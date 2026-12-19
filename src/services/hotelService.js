const {
  Hotel,
  RoomType,
  RoomPricing,
  RoomImage,
  HotelImage,
  HotelAmenity,
  Package,
  Destination,
} = require('../models');
const ApiError = require('../utils/ApiError');
const uploadToCloudinary = require('../utils/uploadToCloudinary');
/**
 * للوحة الإدارة بس — بيرجّع كل الفنادق (حتى المخفية من الكتالوج)
 * مع اسم الوجهة، عشان الأدمن يقدر يدير كل حاجة من صفحة واحدة.
 */
const getAllHotelsForAdmin = async (filters = {}) => {
  const where = {};
  if (filters.destination_id) where.destination_id = filters.destination_id;

  return Hotel.findAll({
    where,
    include: [
      { model: Destination, attributes: ['id', 'name', 'name_ar', 'name_en'] },
      { model: HotelImage, limit: 1, order: [['display_order', 'ASC']] },
    ],
    order: [['createdAt', 'DESC']],
  });
};

/**
 * بيانات فندق كاملة بكل تفاصيله — دي اللي بتتعرض في صفحة الفندق
 * اللي الزائر بيشوفها (صور، أنواع غرف، أسعار، مميزات، باكدجات)
 */
const getHotelDetails = async (hotelId) => {
  const hotel = await Hotel.findOne({
    where: { id: hotelId, is_visible: true },
    include: [
      { model: HotelImage, order: [['display_order', 'ASC']] },
      { model: HotelAmenity },
      { model: Package, where: { is_visible: true }, required: false },
      {
        model: RoomType,
        include: [{ model: RoomPricing }, { model: RoomImage, order: [['display_order', 'ASC']] }],
      },
    ],
  });

  if (!hotel) {
    throw new ApiError(404, 'الفندق غير موجود');
  }

  return hotel;
};

/**
 * زي getHotelDetails بالظبط بس من غير فلترة is_visible — عشان
 * الأدمن يقدر يدير فندق حتى لو مخفي مؤقتاً عن الزوار.
 */
const getHotelDetailsForAdmin = async (hotelId) => {
  const hotel = await Hotel.findOne({
    where: { id: hotelId },
    include: [
      { model: HotelImage, order: [['display_order', 'ASC']] },
      { model: HotelAmenity },
      { model: Package },
      {
        model: RoomType,
        include: [{ model: RoomPricing }, { model: RoomImage, order: [['display_order', 'ASC']] }],
      },
    ],
  });

  if (!hotel) {
    throw new ApiError(404, 'الفندق غير موجود');
  }

  return hotel;
};

const getHotelsByDestination = async (destinationId) => {
  const hotels = await Hotel.findAll({
    where: { destination_id: destinationId, is_visible: true },
    include: [
      { model: HotelImage, limit: 1, order: [['display_order', 'ASC']] },
      {
        model: RoomType,
        // max_adults is used by the public catalogue to prefer the double-room rate,
        // matching the legacy hotels listing without loading a second request per hotel.
        attributes: ['id', 'max_adults', 'max_children'],
        include: [{ model: RoomPricing, attributes: ['price_per_night', 'board_type'] }],
      },
    ],
  });
  return hotels;
};

const createHotel = async (data) => {
  const name = String(data.name || data.name_ar || data.name_en || '').trim();
  return Hotel.create({ ...data, name });
};

const updateHotel = async (hotelId, data) => {
  const hotel = await Hotel.findByPk(hotelId);
  if (!hotel) {
    throw new ApiError(404, 'الفندق غير موجود');
  }
  const updates = { ...data };
  if (!updates.name && (updates.name_ar || updates.name_en)) {
    updates.name = String(updates.name_ar || updates.name_en).trim();
  }
  return hotel.update(updates);
};

const deleteHotel = async (hotelId) => {
  const hotel = await Hotel.findByPk(hotelId);
  if (!hotel) {
    throw new ApiError(404, 'الفندق غير موجود');
  }
  await hotel.destroy();
};

/**
 * بعد ما multer يرفع الصور فعلياً على السيرفر (uploads/)، بنسجل
 * مسار كل صورة في قاعدة البيانات مربوطة بالفندق ده.
 * أول صورة (order=0) بتبقى صورة الغلاف زي ما شفنا في التصميم.
 */
const addHotelImages = async (hotelId, files) => {
  const hotel = await Hotel.findByPk(hotelId);

  if (!hotel) {
    throw new ApiError(404, 'الفندق غير موجود');
  }

  if (!files || files.length === 0) {
    throw new ApiError(400, 'لازم ترفع صورة واحدة على الأقل');
  }

  // نعرف آخر ترتيب موجود
  const lastImage = await HotelImage.findOne({
    where: { hotel_id: hotelId },
    order: [['display_order', 'DESC']],
  });

  const startOrder = lastImage ? lastImage.display_order + 1 : 0;

  // رفع الصور كلها إلى Cloudinary
  const uploadedImages = await Promise.all(
    files.map((file) =>
      uploadToCloudinary(file, `travelaway/hotels/${hotelId}`)
    )
  );

  const imagesData = uploadedImages.map((result, index) => ({
    hotel_id: hotelId,
    image_url: result.secure_url,
    display_order: startOrder + index,
  }));

  return HotelImage.bulkCreate(imagesData);
};
/**
 * إضافة مميزة واحدة أو أكتر للفندق دفعة واحدة (زي "واي فاي"، "سبا"...)
 */
const addHotelAmenities = async (hotelId, labels) => {
  const hotel = await Hotel.findByPk(hotelId);
  if (!hotel) {
    throw new ApiError(404, 'الفندق غير موجود');
  }
  if (!labels || labels.length === 0) {
    throw new ApiError(400, 'لازم تبعت مميزة واحدة على الأقل');
  }

  const amenitiesData = labels.map((item) => {
    if (typeof item === 'string') return { hotel_id: hotelId, label: item };
    const label = String(item.label || item.label_ar || item.label_en || '').trim();
    return { ...item, hotel_id: hotelId, label };
  }).filter((item) => item.label);
  if (!amenitiesData.length) throw new ApiError(400, 'لازم تبعت مميزة واحدة على الأقل');
  return HotelAmenity.bulkCreate(amenitiesData);
};

const deleteHotelAmenity = async (amenityId) => {
  const amenity = await HotelAmenity.findByPk(amenityId);
  if (!amenity) {
    throw new ApiError(404, 'المميزة غير موجودة');
  }
  await amenity.destroy();
};

module.exports = {
  getAllHotelsForAdmin,
  getHotelDetails,
  getHotelDetailsForAdmin,
  getHotelsByDestination,
  createHotel,
  updateHotel,
  deleteHotel,
  addHotelImages,
  addHotelAmenities,
  deleteHotelAmenity,
};
