const ApiError = require('./ApiError');

/**
 * بيحسب عدد الليالي بين تاريخ وصول ومغادرة.
 * بيتأكد كمان إن التواريخ منطقية (المغادرة بعد الوصول).
 */
const calculateNights = (checkIn, checkOut) => {
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

  if (Number.isNaN(checkInDate.getTime()) || Number.isNaN(checkOutDate.getTime())) {
    throw new ApiError(400, 'صيغة التاريخ غير صحيحة');
  }

  const msPerNight = 1000 * 60 * 60 * 24;
  const nights = Math.round((checkOutDate - checkInDate) / msPerNight);

  if (nights <= 0) {
    throw new ApiError(400, 'تاريخ المغادرة لازم يكون بعد تاريخ الوصول');
  }

  return nights;
};

module.exports = { calculateNights };
