const { Op } = require('sequelize');
const { Hotel, RoomType, RoomPricing, Booking } = require('../models');
const ApiError = require('../utils/ApiError');
const { calculateNights } = require('../utils/dateHelpers');
const { buildWhatsAppLink } = require('../utils/whatsapp');
const settingsService = require('./settingsService');

const getStayDates = (checkIn, checkOut) => {
  const dates = [];
  const cursor = new Date(`${checkIn}T00:00:00.000Z`);
  const end = new Date(`${checkOut}T00:00:00.000Z`);
  while (cursor < end) {
    dates.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dates;
};

const getRateSchedule = async (roomTypeId, boardType, checkIn, checkOut) => {
  const nights = getStayDates(checkIn, checkOut);
  const availableRates = await RoomPricing.findAll({
    where: {
      room_type_id: roomTypeId,
      board_type: boardType,
      valid_from: { [Op.lte]: nights[nights.length - 1] },
      valid_to: { [Op.gte]: checkIn },
    },
    order: [['valid_from', 'ASC']],
  });
  const schedule = nights.map((date) => availableRates.find((rate) => rate.valid_from <= date && rate.valid_to >= date));
  return schedule.every(Boolean) ? schedule : null;
};

/**
 * بيحسب رسوم الأطفال حسب سياسة الغرفة نفسها. كل مكان طفل في الغرفة
 * له عمر مجاني ونسبة مستقلة من سعر الليلة.
 */
const calculateChildrenCharge = (childrenAges, roomType, rateSchedule) => {
  if (!childrenAges || childrenAges.length === 0) {
    return { chargeableChildren: 0, childrenTotal: 0 };
  }

  const policies = Array.isArray(roomType.child_policies) ? roomType.child_policies : [];
  const charges = childrenAges.map((age, index) => {
    const policy = policies[index];
    if (!policy || policy.free_age_limit === null || policy.free_age_limit === undefined) return 0;
    if (Number(age) <= Number(policy.free_age_limit)) return 0;
    return rateSchedule.reduce((total, pricing) => total + Number(pricing.price_per_night) * (Number(policy.surcharge_percentage || 0) / 100), 0);
  });
  const chargeableChildren = charges.filter((charge) => charge > 0).length;
  const childrenTotal = charges.reduce((total, charge) => total + charge, 0);

  return { chargeableChildren, childrenTotal };
};

/**
 * ده أهم جزء في نظام الحجز — بياخد بيانات الحجز اللي الزائر
 * دخّلها (فندق، نوع غرفة، تواريخ، عدد أفراد، أعمار الأطفال)، يحسب
 * السعر الإجمالي فعلياً من الداتابيز (مش بيثق في أي سعر جاي من
 * الفرونت اند)، يسجل الحجز، ويرجّع رابط واتساب جاهز.
 */
const createBooking = async (data) => {
  const {
    hotel_id,
    room_type_id,
    board_type,
    check_in,
    check_out,
    adults = 2,
    children = 0,
    children_ages = [],
    customer_name,
    customer_city,
  } = data;

  const hotel = await Hotel.findByPk(hotel_id);
  if (!hotel) {
    throw new ApiError(404, 'الفندق غير موجود');
  }

  const roomType = await RoomType.findOne({
    where: { id: room_type_id, hotel_id },
  });
  if (!roomType) {
    throw new ApiError(404, 'نوع الغرفة غير موجود في هذا الفندق');
  }

  // الغرفة لازم تستوعب عدد الأفراد المطلوب — مفيش "دفع زيادة" لتجاوز
  // السعة القصوى، لازم يختار غرفة أكبر أو يحجز أكتر من غرفة
  if (adults > roomType.max_adults || children > roomType.max_children) {
    throw new ApiError(
      400,
      `نوع الغرفة ده بيستوعب حتى ${roomType.max_adults} كبار و${roomType.max_children} أطفال بس`
    );
  }

  if (children > 0 && children_ages.length !== children) {
    throw new ApiError(400, 'لازم تحدد عمر كل طفل من الأطفال');
  }

  const nights = calculateNights(check_in, check_out);

  // بندوّر على سعر بتاريخ صلاحية بيغطي فترة الحجز بالكامل (من وصول لمغادرة)
  const rateSchedule = await getRateSchedule(room_type_id, board_type, check_in, check_out);

  if (!rateSchedule) {
    throw new ApiError(400, 'مفيش سعر متاح لنظام الإقامة ده في التواريخ اللي اخترتها');
  }

  const roomTotal = rateSchedule.reduce((total, pricing) => total + Number(pricing.price_per_night), 0);
  const { chargeableChildren, childrenTotal } = calculateChildrenCharge(
    children_ages,
    roomType,
    rateSchedule
  );
  const totalPrice = roomTotal + childrenTotal;

  const booking = await Booking.create({
    hotel_id,
    room_type_id,
    customer_name,
    customer_city,
    check_in,
    check_out,
    adults,
    children,
    total_price: totalPrice,
    status: 'استفسار', // كل حجز بيبدأ بحالة "استفسار" لحد ما صاحب الفندق يأكده
  });

  const settings = await settingsService.getSettings();
  const whatsappNumber =
    hotel.whatsapp_number || settings.whatsapp_number || process.env.DEFAULT_WHATSAPP_NUMBER;

  const whatsappLink = whatsappNumber ? buildWhatsAppLink({
    phoneNumber: whatsappNumber,
    hotelName: hotel.name,
    roomName: roomType.name,
    checkIn: check_in,
    checkOut: check_out,
    nights,
    boardType: board_type,
    adults,
    children,
    totalPrice,
  }) : null;

  return {
    booking,
    whatsappLink,
    nights,
    roomTotal,
    childrenTotal,
    chargeableChildren,
    totalPrice,
  };
};

const getAllBookings = async (filters = {}) => {
  const where = {};
  if (filters.hotel_id) where.hotel_id = filters.hotel_id;
  if (filters.status) where.status = filters.status;

  return Booking.findAll({
    where,
    include: [{ model: Hotel, attributes: ['id', 'name'] }],
    order: [['createdAt', 'DESC']],
  });
};

const updateBookingStatus = async (bookingId, status) => {
  const booking = await Booking.findByPk(bookingId);
  if (!booking) {
    throw new ApiError(404, 'الحجز غير موجود');
  }
  return booking.update({ status });
};

module.exports = {
  createBooking,
  getAllBookings,
  updateBookingStatus,
};
