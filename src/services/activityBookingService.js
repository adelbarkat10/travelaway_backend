const { Op } = require('sequelize');
const { Activity, ActivityBooking } = require('../models');
const { calculateActivityTotal } = require('./activityPricingService');
const settingsService = require('./settingsService');
const ApiError = require('../utils/ApiError');
const { ACTIVITY_BOOKING_STATUSES } = require('../models/ActivityBooking');

const normalizePhone = (value) => {
  const digits = String(value || '').replace(/\D/g, '');
  return digits.startsWith('0') ? `20${digits.slice(1)}` : digits;
};

const parseChildAges = (ages, children, adultFallback = true) => {
  if (Array.isArray(ages) && ages.length) {
    if (ages.length !== children) throw new ApiError(400, 'عدد أعمار الأطفال لا يطابق عدد الأطفال');
    const parsed = ages.map(Number);
    if (parsed.some((age) => !Number.isFinite(age) || age < 0 || age >= 18)) {
      throw new ApiError(400, 'أعمار الأطفال يجب أن تكون من 0 إلى أقل من 18 سنة');
    }
    return parsed;
  }
  // The current public form only collects the number of children, not their ages.
  // Until the form captures ages, use the adult rate rather than accidentally quoting children as free.
  return adultFallback ? Array(children).fill(99) : [];
};

const getQuote = async ({ activityId, date, adults = 1, children = 0, childrenAges }) => {
  const activity = await Activity.findOne({ where: { id: activityId, is_visible: true } });
  if (!activity) throw new ApiError(404, 'النشاط غير موجود أو غير متاح');

  const adultCount = Number(adults);
  const childCount = Number(children);
  if (!Number.isInteger(adultCount) || adultCount < 1 || adultCount > 50) throw new ApiError(400, 'عدد البالغين غير صحيح');
  if (!Number.isInteger(childCount) || childCount < 0 || childCount > 50) throw new ApiError(400, 'عدد الأطفال غير صحيح');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || ''))) throw new ApiError(400, 'تاريخ النشاط غير صحيح');
  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) throw new ApiError(400, 'تاريخ النشاط غير صحيح');
  const today = new Date().toISOString().slice(0, 10);
  if (date < today) throw new ApiError(400, 'لا يمكن اختيار تاريخ سابق');
  if (activity.availability_from && date < activity.availability_from) {
    throw new ApiError(400, 'النشاط غير متاح قبل تاريخ بدء الإتاحة');
  }
  if (activity.availability_to && date > activity.availability_to) {
    throw new ApiError(400, 'النشاط غير متاح بعد تاريخ انتهاء الإتاحة');
  }
  const unavailableDates = Array.isArray(activity.unavailable_dates) ? activity.unavailable_dates : [];
  if (unavailableDates.includes(date)) throw new ApiError(400, 'النشاط غير متاح في التاريخ المحدد');

  const ages = parseChildAges(childrenAges, childCount);
  const pricing = await calculateActivityTotal(activity, date, adultCount, ages);
  return {
    activity,
    adults: adultCount,
    children: childCount,
    childrenAges: ages.filter((age) => age < 18),
    adultPrice: pricing.adultPrice,
    childrenTotal: pricing.childrenTotal,
    total: pricing.total,
    price: { pricing_mode: 'per_person' },
  };
};

const create = async (data) => {
  const activityId = Number(data.activity_id);
  const quote = await getQuote({
    activityId,
    date: data.activity_date,
    adults: data.adults,
    children: data.children,
    childrenAges: data.children_ages,
  });

  const customerName = String(data.customer_name || '').trim();
  const customerPhone = String(data.customer_phone || '').trim();
  if (!customerName || customerName.length > 120) throw new ApiError(400, 'اسم العميل مطلوب وبحد أقصى 120 حرفًا');
  if (!/^\+?[\d\s()-]{8,20}$/.test(customerPhone)) throw new ApiError(400, 'رقم الهاتف غير صحيح');

  const booking = await ActivityBooking.create({
    activity_id: activityId,
    activity_date: data.activity_date,
    adults: quote.adults,
    children: quote.children,
    customer_name: customerName,
    customer_phone: customerPhone,
    special_requests: data.special_requests ? String(data.special_requests).slice(0, 2000) : null,
    total_price: quote.total,
    price_snapshot: {
      adult_price: quote.adultPrice,
      children_total: quote.childrenTotal,
      adults: quote.adults,
      children: quote.children,
      children_ages: quote.childrenAges,
      note: quote.children === 0
        ? 'لا يوجد أطفال ضمن الطلب.'
        : quote.childrenAges.length
          ? 'تم حساب الأطفال حسب الأعمار المرسلة.'
          : 'لم تُرسل أعمار الأطفال؛ تم احتساب الطفل بسعر البالغ لتجنب تسعير أقل من المطلوب.',
    },
  });

  // WhatsApp is a follow-up convenience; a settings lookup failure must not
  // turn a successfully saved booking into an apparent submission failure.
  let configuredPhone = quote.activity.whatsapp_number || process.env.DEFAULT_WHATSAPP_NUMBER || '';
  try {
    const settings = await settingsService.getSettings();
    configuredPhone = quote.activity.whatsapp_number || settings.whatsapp_number || process.env.DEFAULT_WHATSAPP_NUMBER || '';
  } catch (error) {
    // Keep the booking saved and return success without a WhatsApp redirect.
  }
  const normalizedPhone = normalizePhone(configuredPhone);
  const phone = /^\d{8,15}$/.test(normalizedPhone) ? normalizedPhone : null;
  const message = [
    `طلب نشاط جديد #${booking.id}`,
    `النشاط: ${quote.activity.title || quote.activity.name}`,
    `التاريخ: ${data.activity_date}`,
    `العميل: ${customerName}`,
    `الهاتف: ${customerPhone}`,
    `الأشخاص: ${quote.adults} بالغ، ${quote.children} طفل`,
    `الإجمالي التقديري: ${quote.total} جنيه`,
    data.special_requests ? `ملاحظات: ${String(data.special_requests).slice(0, 500)}` : null,
  ].filter(Boolean).join('\n');

  return {
    booking,
    total: quote.total,
    whatsappLink: phone ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}` : null,
  };
};

const listAdmin = async ({ status, search } = {}) => {
  const where = {};
  const normalizedSearch = String(search || '').trim().slice(0, 100);
  if (status && ACTIVITY_BOOKING_STATUSES.includes(status)) where.status = status;
  if (normalizedSearch) {
    where[Op.or] = [
      { customer_name: { [Op.iLike]: `%${normalizedSearch}%` } },
      { customer_phone: { [Op.iLike]: `%${normalizedSearch}%` } },
    ];
  }
  return ActivityBooking.findAll({
    where,
    include: [{ model: Activity, attributes: ['id', 'name', 'title'] }],
    order: [['createdAt', 'DESC']],
  });
};

const updateStatus = async (id, status) => {
  const bookingId = Number(id);
  if (!Number.isInteger(bookingId) || bookingId < 1) throw new ApiError(400, 'رقم طلب النشاط غير صحيح');
  if (!ACTIVITY_BOOKING_STATUSES.includes(status)) throw new ApiError(400, 'حالة الطلب غير صحيحة');
  const booking = await ActivityBooking.findByPk(bookingId);
  if (!booking) throw new ApiError(404, 'طلب النشاط غير موجود');
  return booking.update({ status });
};

module.exports = { getQuote, create, listAdmin, updateStatus };
