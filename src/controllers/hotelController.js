const hotelService = require('../services/hotelService');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

const getAllHotelsForAdmin = asyncHandler(async (req, res) => {
  const { destination_id } = req.query;
  const hotels = await hotelService.getAllHotelsForAdmin({ destination_id });
  res.status(200).json(new ApiResponse(200, hotels));
});

const getHotelDetails = asyncHandler(async (req, res) => {
  const hotel = await hotelService.getHotelDetails(req.params.id);
  res.status(200).json(new ApiResponse(200, hotel));
});

const getHotelDetailsForAdmin = asyncHandler(async (req, res) => {
  const hotel = await hotelService.getHotelDetailsForAdmin(req.params.id);
  res.status(200).json(new ApiResponse(200, hotel));
});

const getHotelsByDestination = asyncHandler(async (req, res) => {
  const hotels = await hotelService.getHotelsByDestination(req.params.destinationId);
  res.status(200).json(new ApiResponse(200, hotels));
});

const createHotel = asyncHandler(async (req, res) => {
  const hotel = await hotelService.createHotel(req.body);
  res.status(201).json(new ApiResponse(201, hotel, 'تم إضافة الفندق بنجاح'));
});

const updateHotel = asyncHandler(async (req, res) => {
  const hotel = await hotelService.updateHotel(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, hotel, 'تم تحديث الفندق بنجاح'));
});

const deleteHotel = asyncHandler(async (req, res) => {
  await hotelService.deleteHotel(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'تم حذف الفندق بنجاح'));
});

const uploadHotelImages = asyncHandler(async (req, res) => {
  const images = await hotelService.addHotelImages(req.params.id, req.files);
  res.status(201).json(new ApiResponse(201, images, 'تم رفع الصور بنجاح'));
});

const addHotelAmenities = asyncHandler(async (req, res) => {
  const { labels, items } = req.body; // labels يدعم الشكل القديم، وitems يدعم الأسماء المترجمة.
  if (!labels && !items) throw new ApiError(400, 'قائمة المميزات مطلوبة');
  const amenities = await hotelService.addHotelAmenities(req.params.id, items || labels);
  res.status(201).json(new ApiResponse(201, amenities, 'تم إضافة المميزات بنجاح'));
});

const deleteHotelAmenity = asyncHandler(async (req, res) => {
  await hotelService.deleteHotelAmenity(req.params.amenityId);
  res.status(200).json(new ApiResponse(200, null, 'تم حذف المميزة بنجاح'));
});

module.exports = {
  getAllHotelsForAdmin,
  getHotelDetails,
  getHotelDetailsForAdmin,
  getHotelsByDestination,
  createHotel,
  updateHotel,
  deleteHotel,
  uploadHotelImages,
  addHotelAmenities,
  deleteHotelAmenity,
};
