const Lead = require('../models/Lead');
const ApiError = require('../utils/ApiError');

const SERVICE_TYPES = new Set([
  'flight',
  'bus',
  'honeymoon',
  'day_use',
  'cruise',
  'nile',
  'tour_package',
  'general',
]);

const TRIP_TYPES = new Set(['one_way', 'round_trip']);
const LEAD_STATUSES = new Set(['new', 'contacted', 'quoted', 'confirmed', 'closed']);
const UPDATE_FIELDS = ['status', 'assigned_to', 'internal_notes'];

const normalizePassengerCount = (value, minimum, maximum, fallback) => {
  const count = Number(value) || fallback;
  return Math.max(minimum, Math.min(maximum, count));
};

const create = async (input) => {
  const {
    service_type: serviceType,
    name,
    phone,
    email,
    from,
    to,
    travelDate,
    returnDate,
    tripType,
    adults,
    children,
    infants,
    details,
  } = input;

  if (!SERVICE_TYPES.has(serviceType)) {
    throw new ApiError(400, 'نوع الطلب غير صحيح');
  }

  if (!name || !phone || !from || !to || !travelDate) {
    throw new ApiError(400, 'من فضلك أكمل البيانات الأساسية');
  }

  if (tripType && !TRIP_TYPES.has(tripType)) {
    throw new ApiError(400, 'نوع الرحلة غير صحيح');
  }

  if (tripType === 'round_trip' && !returnDate) {
    throw new ApiError(400, 'تاريخ العودة مطلوب لرحلة الذهاب والعودة');
  }

  if (returnDate && new Date(returnDate) < new Date(travelDate)) {
    throw new ApiError(400, 'تاريخ العودة يجب أن يكون بعد تاريخ الذهاب');
  }

  const normalizedName = String(name).trim();
  const normalizedPhone = String(phone).trim();
  if (normalizedName.length < 2 || normalizedPhone.replace(/\D/g, '').length < 8) {
    throw new ApiError(400, 'الاسم أو رقم الهاتف غير صحيح');
  }

  return Lead.create({
    service_type: serviceType,
    customer_name: normalizedName,
    phone: normalizedPhone,
    email: email ? String(email).trim() : null,
    from_location: String(from).trim(),
    to_location: String(to).trim(),
    travel_date: travelDate,
    adults: normalizePassengerCount(adults, 1, 50, 1),
    children: normalizePassengerCount(children, 0, 30, 0),
    infants: normalizePassengerCount(infants, 0, 20, 0),
    trip_type: tripType || null,
    return_date: returnDate || null,
    details: details ? String(details).slice(0, 1500) : null,
    source: 'website',
  });
};

const list = async (filters = {}) => {
  const where = {};

  if (SERVICE_TYPES.has(filters.service_type)) {
    where.service_type = filters.service_type;
  }

  if (filters.status) {
    where.status = filters.status;
  }

  return Lead.findAll({
    where,
    order: [['createdAt', 'DESC']],
    limit: 300,
  });
};

const update = async (id, input) => {
  if (input.status && !LEAD_STATUSES.has(input.status)) {
    throw new ApiError(400, 'حالة الطلب غير صحيحة');
  }

  const lead = await Lead.findByPk(id);
  if (!lead) {
    throw new ApiError(404, 'الطلب غير موجود');
  }

  for (const field of UPDATE_FIELDS) {
    if (input[field] !== undefined) {
      lead[field] = input[field];
    }
  }

  await lead.save();
  return lead;
};

module.exports = { create, list, update };
