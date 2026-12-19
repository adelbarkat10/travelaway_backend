const packageService = require('../services/packageService');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');

const getPackagesByHotel = asyncHandler(async (req, res) => {
  const packages = await packageService.getPackagesByHotel(req.params.hotelId);
  res.status(200).json(new ApiResponse(200, packages));
});

const createPackage = asyncHandler(async (req, res) => {
  const pkg = await packageService.createPackage(req.params.hotelId, req.body);
  res.status(201).json(new ApiResponse(201, pkg, 'تم إضافة الباكدج بنجاح'));
});

const updatePackage = asyncHandler(async (req, res) => {
  const pkg = await packageService.updatePackage(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, pkg, 'تم تحديث الباكدج بنجاح'));
});

const deletePackage = asyncHandler(async (req, res) => {
  await packageService.deletePackage(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'تم حذف الباكدج بنجاح'));
});

module.exports = {
  getPackagesByHotel,
  createPackage,
  updatePackage,
  deletePackage,
};
