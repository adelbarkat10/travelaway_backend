let xlsxModulePromise;
const getXLSX = () => {
  if (!xlsxModulePromise) xlsxModulePromise = import('xlsx');
  return xlsxModulePromise;
};
const { Hotel, Destination, RoomType, RoomPricing } = require('../models');
const ApiError = require('../utils/ApiError');

/**
 * بيجيب كل أسعار كل الفنادق ويحوّلها لملف Excel جاهز للتنزيل.
 * كل صف = سعر واحد (نوع غرفة + نظام إقامة معين)، وعمود price_id
 * مخفي شكلياً بس مهم جداً — هو اللي بيربط الصف ده بالسعر الصح
 * وقت الرفع تاني، عشان النظام يعرف يحدّث الصف ده بالظبط.
 */
const exportPricesToExcel = async () => {
  const XLSX = await getXLSX();
  const pricingRows = await RoomPricing.findAll({
    include: [
      {
        model: RoomType,
        include: [{ model: Hotel, include: [{ model: Destination }] }],
      },
    ],
  });

  const sheetData = pricingRows.map((price) => ({
    price_id: price.id,
    الوجهة: price.RoomType.Hotel.Destination.name,
    الفندق: price.RoomType.Hotel.name,
    نوع_الغرفة: price.RoomType.name,
    نظام_الإقامة: price.board_type,
    السعر_الحالي: Number(price.price_per_night),
  }));

  const worksheet = XLSX.utils.json_to_sheet(sheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'الأسعار');

  // بيرجّع الملف كـ buffer عشان الـ controller يبعته مباشرة كـ response
  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
};

/**
 * بياخد ملف الإكسل المعدّل (كـ buffer)، يقرا الصفوف، ويحدّث
 * بس الأسعار اللي اتغيّرت فعلياً عن قيمتها القديمة — مش بيلمس
 * أي سعر متطابق مع القديم عشان نوفر عمليات كتابة على الداتابيز.
 */
const importPricesFromExcel = async (fileBuffer) => {
  const XLSX = await getXLSX();
  const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

  if (rows.length === 0) {
    throw new ApiError(400, 'الملف فاضي أو مش بالصيغة الصحيحة');
  }

  let updatedCount = 0;
  const errors = [];

  for (const row of rows) {
    const priceId = row.price_id;
    const newPrice = row.السعر_الحالي;

    if (!priceId || newPrice === undefined || newPrice === null) {
      errors.push(`صف ناقصه بيانات: ${JSON.stringify(row)}`);
      continue;
    }

    const pricing = await RoomPricing.findByPk(priceId);
    if (!pricing) {
      errors.push(`السعر برقم ${priceId} مش موجود (يمكن اتحذف)`);
      continue;
    }

    if (Number(pricing.price_per_night) !== Number(newPrice)) {
      await pricing.update({ price_per_night: newPrice });
      updatedCount += 1;
    }
  }

  return { updatedCount, totalRows: rows.length, errors };
};

module.exports = { exportPricesToExcel, importPricesFromExcel };
