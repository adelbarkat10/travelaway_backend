const bookingService = require('../services/bookingService');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

const createBooking = asyncHandler(async (req, res) => {
  const { hotel_id, room_type_id, board_type, check_in, check_out } = req.body;

  
  if (!hotel_id || !room_type_id || !board_type || !check_in || !check_out) {
    throw new ApiError(400, 'البيانات الأساسية للحجز ناقصة');
  }

  const result = await bookingService.createBooking(req.body);
  res.status(201).json(new ApiResponse(201, result, 'تم تسجيل الحجز بنجاح'));
});

const getAllBookings = asyncHandler(async (req, res) => {
  const { hotel_id, status } = req.query;
  const bookings = await bookingService.getAllBookings({ hotel_id, status });
  res.status(200).json(new ApiResponse(200, bookings));
});

const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!status) {
    throw new ApiError(400, 'الحالة الجديدة مطلوبة');
  }
  const booking = await bookingService.updateBookingStatus(req.params.id, status);
  res.status(200).json(new ApiResponse(200, booking, 'تم تحديث حالة الحجز'));
});

module.exports = {
  createBooking,
  getAllBookings,
  updateBookingStatus,
};
