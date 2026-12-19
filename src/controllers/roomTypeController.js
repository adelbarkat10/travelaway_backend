const roomTypeService = require('../services/roomTypeService');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

const getRoomTypesByHotel = asyncHandler(async (req, res) => {
  const roomTypes = await roomTypeService.getRoomTypesByHotel(req.params.hotelId);
  res.status(200).json(new ApiResponse(200, roomTypes));
});

const createRoomType = asyncHandler(async (req, res) => {
  const { name, name_ar, name_en } = req.body;
  if (![name, name_ar, name_en].some((value) => typeof value === 'string' && value.trim().length >= 2)) {
    throw new ApiError(400, 'اسم نوع الغرفة مطلوب بالعربية أو الإنجليزية');
  }
  const roomType = await roomTypeService.createRoomType(req.params.hotelId, req.body);
  res.status(201).json(new ApiResponse(201, roomType, 'تم إضافة نوع الغرفة بنجاح'));
});

const createRoomTypesBulk = asyncHandler(async (req, res) => {
  const rooms = await roomTypeService.createRoomTypesBulk(req.params.hotelId, req.body.rooms);
  res.status(201).json(new ApiResponse(201, rooms, 'تم حفظ الغرف والأسعار بنجاح'));
});

const updateRoomType = asyncHandler(async (req, res) => {
  const roomType = await roomTypeService.updateRoomType(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, roomType, 'تم تحديث نوع الغرفة بنجاح'));
});

const deleteRoomType = asyncHandler(async (req, res) => {
  await roomTypeService.deleteRoomType(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'تم حذف نوع الغرفة بنجاح'));
});

const uploadRoomImages = asyncHandler(async (req, res) => {
  const images = await roomTypeService.addRoomImages(req.params.id, req.files);
  res.status(201).json(new ApiResponse(201, images, 'Room images uploaded'));
});

const setRoomPricing = asyncHandler(async (req, res) => {
  const { board_type, price_per_night } = req.body;
  if (!board_type || price_per_night === undefined) {
    throw new ApiError(400, 'نظام الإقامة والسعر مطلوبين');
  }
  const pricing = await roomTypeService.setRoomPricing(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, pricing, 'تم حفظ السعر بنجاح'));
});

const deleteRoomPricing = asyncHandler(async (req, res) => {
  await roomTypeService.deleteRoomPricing(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'تم حذف السعر بنجاح'));
});

const updateRoomPricing = asyncHandler(async (req, res) => {
  const pricing = await roomTypeService.updateRoomPricing(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, pricing, 'تم تحديث السعر بنجاح'));
});


const downloadRoomRatesTemplate = asyncHandler(async (req, res) => {
  const buffer = await roomTypeService.buildRoomWorkbook();
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="travelaway-hotel-room-rates.xlsx"');
  res.send(buffer);
});
const previewRoomRatesImport = asyncHandler(async (req, res) => {
  if (!req.file?.buffer) throw new ApiError(400, 'ارفع ملف Excel أولاً');
  const result = await roomTypeService.previewRoomWorkbook(req.file.buffer);
  res.status(200).json(new ApiResponse(200, result));
});
const commitRoomRatesImport = asyncHandler(async (req, res) => {
  if (!req.file?.buffer) throw new ApiError(400, 'ارفع ملف Excel أولاً');
  const result = await roomTypeService.importRoomWorkbook(req.file.buffer);
  res.status(200).json(new ApiResponse(200, result, 'تم تحديث أسعار الغرف المخصصة من Excel'));
});

module.exports = {
  downloadRoomRatesTemplate, previewRoomRatesImport, commitRoomRatesImport,
  getRoomTypesByHotel,
  createRoomType,
  createRoomTypesBulk,
  updateRoomType,
  deleteRoomType,
  uploadRoomImages,
  setRoomPricing,
  updateRoomPricing,
  deleteRoomPricing,
};
