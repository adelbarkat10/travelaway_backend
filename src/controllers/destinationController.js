const destinationService = require('../services/destinationService');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');

const getAllDestinations = asyncHandler(async (req, res) => {
  const destinations = await destinationService.getAllDestinations();
  res.status(200).json(new ApiResponse(200, destinations));
});

const getDestinationById = asyncHandler(async (req, res) => {
  const destination = await destinationService.getDestinationById(req.params.id);
  res.status(200).json(new ApiResponse(200, destination));
});

const createDestination = asyncHandler(async (req, res) => {
  const destination = await destinationService.createDestination(req.body);
  res.status(201).json(new ApiResponse(201, destination, 'تم إضافة الوجهة بنجاح'));
});

const updateDestination = asyncHandler(async (req, res) => {
  const destination = await destinationService.updateDestination(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, destination, 'تم تحديث الوجهة بنجاح'));
});

const deleteDestination = asyncHandler(async (req, res) => {
  await destinationService.deleteDestination(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'تم حذف الوجهة بنجاح'));
});

const uploadDestinationImage = asyncHandler(async (req, res) => {
  const destination = await destinationService.setDestinationImage(req.params.id, req.file);
  res.status(200).json(new ApiResponse(200, destination, 'تم تحديث صورة الوجهة بنجاح'));
});

module.exports = {
  getAllDestinations,
  getDestinationById,
  createDestination,
  updateDestination,
  deleteDestination,
  uploadDestinationImage,
};
