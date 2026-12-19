const { Op } = require('sequelize');
const XLSX = require('xlsx');
const { sequelize, Hotel, RoomType, RoomPricing, RoomImage } = require('../models');
const { BOARD_TYPES } = require('../models/RoomPricing');
const ApiError = require('../utils/ApiError');
const uploadToCloudinary = require('../utils/uploadToCloudinary');

const assertSupportedCapacity = (data) => {
  const adults = Number(data.max_adults);
  const children = Number(data.max_children);
  if (!Number.isInteger(adults) || adults < 1 || !Number.isInteger(children) || children < 0 || children > 12) {
    throw new ApiError(400, 'السعة غير صحيحة: اختر عدد كبار لا يقل عن 1، وعدد أطفال من 0 إلى 12.');
  }
};

const getRoomTypesByHotel = async (hotelId) => {
  return RoomType.findAll({
    where: { hotel_id: hotelId },
    include: [{ model: RoomPricing }, { model: RoomImage, order: [['display_order', 'ASC']] }],
  });
};

const createRoomType = async (hotelId, data) => {
  const hotel = await Hotel.findByPk(hotelId);
  if (!hotel) {
    throw new ApiError(404, 'الفندق غير موجود');
  }
  assertSupportedCapacity(data);
  const name = String(data.name || data.name_ar || data.name_en || '').trim();
  if (name.length < 2) throw new ApiError(400, 'اسم نوع الغرفة مطلوب بالعربية أو الإنجليزية');
  return RoomType.create({ ...data, name, hotel_id: hotelId });
};

const updateRoomType = async (roomTypeId, data) => {
  const roomType = await RoomType.findByPk(roomTypeId);
  if (!roomType) {
    throw new ApiError(404, 'نوع الغرفة غير موجود');
  }
  assertSupportedCapacity({ ...roomType.toJSON(), ...data });
  return roomType.update(data);
};

const createRoomTypesBulk = async (hotelId, rooms) => {
  const hotel = await Hotel.findByPk(hotelId);
  if (!hotel) throw new ApiError(404, 'الفندق غير موجود');
  if (!Array.isArray(rooms) || !rooms.length) throw new ApiError(400, 'أضف غرفة واحدة على الأقل');

  return sequelize.transaction(async (transaction) => {
    const created = [];
    for (const roomData of rooms) {
      const { pricings, ...roomFields } = roomData;
      assertSupportedCapacity(roomFields);
      const legacyName = String(roomFields.name || roomFields.name_ar || roomFields.name_en || '').trim();
      if (legacyName.length < 2) throw new ApiError(400, 'اسم كل غرفة مطلوب بالعربية أو الإنجليزية');
      if (!Array.isArray(pricings) || !pricings.length) throw new ApiError(400, `أضف سعراً واحداً على الأقل لغرفة ${roomFields.name}`);
      const hasOverlappingPeriods = pricings.some((pricing, index) => pricings.some((otherPricing, otherIndex) => (
        index !== otherIndex
        && pricing.board_type === otherPricing.board_type
        && pricing.valid_from <= otherPricing.valid_to
        && pricing.valid_to >= otherPricing.valid_from
      )));
      if (hasOverlappingPeriods) throw new ApiError(400, `فترات التسعير لنفس نظام الإقامة في غرفة ${roomFields.name} متداخلة.`);
      const room = await RoomType.create({ ...roomFields, name: legacyName, hotel_id: hotelId }, { transaction });
      for (const pricing of pricings) {
        if (!pricing.board_type?.trim() || pricing.price_per_night === undefined || !pricing.valid_from || !pricing.valid_to || pricing.valid_to < pricing.valid_from) {
          throw new ApiError(400, `راجع أسعار وتواريخ غرفة ${roomFields.name}`);
        }
        await RoomPricing.create({ room_type_id: room.id, board_type: pricing.board_type, price_per_night: pricing.price_per_night, valid_from: pricing.valid_from, valid_to: pricing.valid_to, extra_child_price: 0 }, { transaction });
      }
      created.push(room);
    }
    return created;
  });
};

const deleteRoomType = async (roomTypeId) => {
  const roomType = await RoomType.findByPk(roomTypeId);
  if (!roomType) {
    throw new ApiError(404, 'نوع الغرفة غير موجود');
  }
  await roomType.destroy();
};

const addRoomImages = async (roomTypeId, files) => {
  const roomType = await RoomType.findByPk(roomTypeId);
  if (!roomType) throw new ApiError(404, 'Room not found');
  if (!files?.length) throw new ApiError(400, 'Select at least one image');
  const lastImage = await RoomImage.findOne({ where: { room_type_id: roomTypeId }, order: [['display_order', 'DESC']] });
  const uploaded = await Promise.all(files.map((file) => uploadToCloudinary(file, `travelaway/rooms/${roomTypeId}`)));
  return RoomImage.bulkCreate(uploaded.map((image, index) => ({
    room_type_id: roomTypeId,
    image_url: image.secure_url,
    display_order: (lastImage ? lastImage.display_order + 1 : 0) + index,
  })));
};

/**
 * دلوقتي كل سعر ليه فترة صلاحية (من - إلى) بدل ما يكون سعر ثابت
 * طول السنة. ده معناه ممكن يكون فيه أكتر من سعر لنفس نظام الإقامة،
 * كل واحد لفترة مختلفة (موسم الصيف، الشتاء...).
 *
 * قبل ما نضيف سعر جديد، بنتأكد إنه مش بيتداخل مع فترة سعر موجود
 * فعلاً لنفس نوع الغرفة ونفس نظام الإقامة — عشان محدش يقدر يحط
 * سعرين مختلفين لنفس اليوم بالغلط.
 */
const validatePricingPeriod = async (roomTypeId, data, excludedPricingId = null) => {
  const { board_type, price_per_night, valid_from, valid_to, extra_child_price } = data;

  const roomType = await RoomType.findByPk(roomTypeId);
  if (!roomType) {
    throw new ApiError(404, 'نوع الغرفة غير موجود');
  }

  if (new Date(valid_from) > new Date(valid_to)) {
    throw new ApiError(400, 'تاريخ البداية لازم يكون قبل تاريخ النهاية');
  }

  // فحص التداخل: أي سعر موجود لنفس الغرفة ونفس نظام الإقامة وفترته
  // بتتقاطع مع الفترة الجديدة (بأي شكل تداخل)
  const where = {
      room_type_id: roomTypeId,
      board_type,
      valid_from: { [Op.lte]: valid_to },
      valid_to: { [Op.gte]: valid_from },
  };
  if (excludedPricingId) where.id = { [Op.ne]: excludedPricingId };
  const overlapping = await RoomPricing.findOne({ where });

  if (overlapping) {
    throw new ApiError(
      400,
      `في سعر موجود بالفعل لنظام الإقامة ده بيتداخل مع الفترة دي (${overlapping.valid_from} إلى ${overlapping.valid_to})`
    );
  }
};

const setRoomPricing = async (roomTypeId, data) => {
  const { board_type, price_per_night, valid_from, valid_to, extra_child_price } = data;
  await validatePricingPeriod(roomTypeId, data);

  return RoomPricing.create({
    room_type_id: roomTypeId,
    board_type,
    price_per_night,
    valid_from,
    valid_to,
    extra_child_price: extra_child_price || 0,
  });
};

const updateRoomPricing = async (pricingId, data) => {
  const pricing = await RoomPricing.findByPk(pricingId);
  if (!pricing) throw new ApiError(404, 'السعر غير موجود');
  const next = { ...pricing.toJSON(), ...data };
  await validatePricingPeriod(pricing.room_type_id, next, pricingId);
  return pricing.update({
    board_type: next.board_type,
    price_per_night: next.price_per_night,
    valid_from: next.valid_from,
    valid_to: next.valid_to,
    extra_child_price: next.extra_child_price || 0,
  });
};

const deleteRoomPricing = async (pricingId) => {
  const pricing = await RoomPricing.findByPk(pricingId);
  if (!pricing) {
    throw new ApiError(404, 'السعر غير موجود');
  }
  await pricing.destroy();
};


// Spreadsheet workflow: one row represents one hotel/room/board/date-period rate.
const ROOM_SHEET_HEADERS = ['Hotel ID', 'Hotel Name', 'Room Type ID', 'Room Name', 'Category', 'Adults', 'Children', 'Board Type', 'Valid From (YYYY-MM-DD)', 'Valid To (YYYY-MM-DD)', 'Price Per Night', 'Extra Child Price'];
const buildRoomWorkbook = async () => {
  const hotels = await Hotel.findAll({ include: [{ model: RoomType, include: [RoomPricing] }] });
  const rows = [ROOM_SHEET_HEADERS];
  for (const hotel of hotels) for (const room of hotel.RoomTypes || []) {
    if (room.room_category !== 'custom') continue;
    // Export custom-room pricing only; the three preset categories are intentionally excluded.
    for (const price of room.RoomPricings || []) rows.push([hotel.id, hotel.name, room.id, room.name, room.room_category, room.max_adults, room.max_children, price.board_type, price.valid_from, price.valid_to, Number(price.price_per_night), Number(price.extra_child_price || 0)]);
    if (!(room.RoomPricings || []).length) rows.push([hotel.id, hotel.name, room.id, room.name, room.room_category, room.max_adults, room.max_children, '', '', '', '', 0]);
  }
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = ROOM_SHEET_HEADERS.map((h) => ({ wch: Math.max(18, h.length + 2) }));
  XLSX.utils.book_append_sheet(wb, ws, 'Hotel Room Rates');
  const guide = XLSX.utils.aoa_to_sheet([['Instructions'], ['Each row is one room + board type + date period.'], ['Keep Hotel ID and Room Type ID unchanged.'], ['Dates must use YYYY-MM-DD.'], ['Do not overlap date periods for the same room and board type.'], ['Blank price rows are ignored.'], ['Import preview validates rows before applying any changes.']]);
  XLSX.utils.book_append_sheet(wb, guide, 'Instructions');
  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
};
const parseRoomWorkbook = async (buffer) => {
  let wb;
  try { wb = XLSX.read(buffer, { type: 'buffer', cellDates: false }); } catch { throw new ApiError(400, 'ملف Excel غير صالح'); }
  const ws = wb.Sheets['Hotel Room Rates'] || wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(ws, { defval: '', raw: false, dateNF: 'yyyy-mm-dd' });
  const errors = []; const valid = [];
  for (let i = 0; i < rows.length; i += 1) {
    const r = rows[i]; const rowNo = i + 2;
    const roomId = Number(r['Room Type ID']); const hotelId = Number(r['Hotel ID']);
    if (!r['Price Per Night'] && !r['Board Type']) continue;
    const price = Number(r['Price Per Night']);
    const normalizeDate = (value) => { if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10); const text = String(value || '').trim(); const match = text.match(/^(\d{4}-\d{2}-\d{2})/); return match ? match[1] : text; };
    const from = normalizeDate(r['Valid From (YYYY-MM-DD)']); const to = normalizeDate(r['Valid To (YYYY-MM-DD)']);
    if (!Number.isInteger(roomId) || !Number.isInteger(hotelId) || !r['Board Type'] || !/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || to < from || !Number.isFinite(price) || price < 0) { errors.push({ row: rowNo, message: 'راجع معرف الفندق والغرفة ونظام الإقامة والتواريخ والسعر.' }); continue; }
    const room = await RoomType.findOne({ where: { id: roomId, hotel_id: hotelId } });
    if (!room) { errors.push({ row: rowNo, message: 'الغرفة لا تتبع الفندق المحدد أو غير موجودة.' }); continue; }
    if (room.room_category !== 'custom') { errors.push({ row: rowNo, message: 'الاستيراد من Excel متاح للغرف المخصصة فقط؛ الغرف الثلاث الأساسية محمية.' }); continue; }
    valid.push({ row: rowNo, room_type_id: roomId, board_type: String(r['Board Type']).trim(), valid_from: from, valid_to: to, price_per_night: price, extra_child_price: Number(r['Extra Child Price'] || 0) });
  }
  const keys = new Set();
  for (const r of valid) { const key = `${r.room_type_id}|${r.board_type}|${r.valid_from}|${r.valid_to}`; if (keys.has(key)) errors.push({ row: r.row, message: 'صف مكرر لنفس الغرفة والإقامة والفترة.' }); keys.add(key); }
  return { valid, errors };
};
const previewRoomWorkbook = async (buffer) => {
  const parsed = await parseRoomWorkbook(buffer);
  return { total_valid: parsed.valid.length, total_errors: parsed.errors.length, errors: parsed.errors, preview: parsed.valid.slice(0, 100) };
};
const importRoomWorkbook = async (buffer) => {
  const parsed = await parseRoomWorkbook(buffer);
  if (parsed.errors.length) throw new ApiError(400, `لم يتم تطبيق الملف لوجود ${parsed.errors.length} أخطاء. راجع المعاينة أولاً.`);
  return sequelize.transaction(async (transaction) => {
    let created = 0; let updated = 0;
    for (const r of parsed.valid) {
      const overlap = await RoomPricing.findOne({ where: { room_type_id: r.room_type_id, board_type: r.board_type, valid_from: { [Op.lte]: r.valid_to }, valid_to: { [Op.gte]: r.valid_from } }, transaction });
      if (overlap && overlap.valid_from === r.valid_from && overlap.valid_to === r.valid_to) { await overlap.update({ price_per_night: r.price_per_night, extra_child_price: r.extra_child_price }, { transaction }); updated += 1; }
      else if (overlap) throw new ApiError(400, `تداخل في الفترات للغرفة ${r.room_type_id} (صف ${r.row}). لم يتم تطبيق أي تغيير.`);
      else { await RoomPricing.create({ room_type_id: r.room_type_id, board_type: r.board_type, valid_from: r.valid_from, valid_to: r.valid_to, price_per_night: r.price_per_night, extra_child_price: r.extra_child_price }, { transaction }); created += 1; }
    }
    return { created, updated, total: created + updated };
  });
};

module.exports = {
  getRoomTypesByHotel,
  createRoomType,
  createRoomTypesBulk,
  updateRoomType,
  deleteRoomType,
  addRoomImages,
  setRoomPricing,
  updateRoomPricing,
  deleteRoomPricing,
  buildRoomWorkbook,
  previewRoomWorkbook,
  importRoomWorkbook,
};
