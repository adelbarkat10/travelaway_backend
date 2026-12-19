const { Op } = require('sequelize');
const { Activity, ActivityType, ActivityImage, ActivityPricePeriod, ActivityChildPriceRule, Destination } = require('../models');
const ApiError = require('../utils/ApiError');
const uploadToCloudinary = require('../utils/uploadToCloudinary');
const { priceForDate } = require('./activityPricingService');

const trimList = (items = []) => [...new Set(items.map((item) => String(item).trim()).filter(Boolean))];
const overlaps = (fromA, toA, fromB, toB) => fromA <= toB && fromB <= toA;
const activityInclude = (full = false) => [
  { model: Destination, attributes: ['id', 'name', 'name_ar', 'name_en'] },
  { model: ActivityType, attributes: ['id', 'name', 'name_ar', 'name_en'] },
  { model: ActivityImage, ...(full ? { order: [['display_order', 'ASC']] } : { limit: 1, order: [['display_order', 'ASC']] }) },
  ...(full ? [{ model: ActivityPricePeriod, order: [['valid_from', 'ASC']] }, { model: ActivityChildPriceRule, order: [['age_from', 'ASC']] }] : []),
];
const normalize = (data) => {
  const title = String(data.title || data.title_ar || data.title_en || data.name || '').trim();
  const normalized = {
    ...data,
    title: title || data.title,
    name: title || data.name,
    category: data.category || data.category_ar || data.category_en || 'activity',
  };
  for (const key of ['included_items', 'excluded_items', 'bring_items']) {
    if (Array.isArray(data[key])) normalized[key] = trimList(data[key]);
    for (const lang of ['ar', 'en']) {
      const localizedKey = `${key}_${lang}`;
      if (Array.isArray(data[localizedKey])) normalized[localizedKey] = trimList(data[localizedKey]);
    }
  }
  if (Array.isArray(data.operating_days)) normalized.operating_days = [...new Set(data.operating_days.map(Number))].sort();
  return normalized;
};
const getAdminList = async (filters = {}) => {
  const where = {}; if (filters.destination_id) where.destination_id = filters.destination_id; if (filters.activity_type_id) where.activity_type_id = filters.activity_type_id;
  return Activity.findAll({ where, include: activityInclude(false), order: [['createdAt', 'DESC']] });
};
const getAdmin = async (id) => {
  const item = await Activity.findByPk(id, { include: activityInclude(true) });
  if (!item) throw new ApiError(404, 'النشاط غير موجود'); return item;
};
const getPublicList = async (filters = {}) => {
  const where = { is_visible: true }; if (filters.destination_id) where.destination_id = filters.destination_id; if (filters.activity_type_id) where.activity_type_id = filters.activity_type_id;
  if (filters.search) where[Op.or] = [ { title: { [Op.iLike]: `%${filters.search}%` } }, { title_ar: { [Op.iLike]: `%${filters.search}%` } }, { title_en: { [Op.iLike]: `%${filters.search}%` } }, { name: { [Op.iLike]: `%${filters.search}%` } } ];
  // The public cards need price-period data so their displayed "starting from"
  // amount stays aligned with the date-aware price used on the detail page.
  const rows = await Activity.findAll({ where, include: activityInclude(true), order: [['createdAt', 'DESC']] });
  if (!filters.date) return rows;
  const available = []; for (const item of rows) { try { await priceForDate(item, filters.date); available.push(item); } catch (_) {} } return available;
};
const getPublic = async (id) => {
  const item = await Activity.findOne({ where: { id, is_visible: true }, include: activityInclude(true) });
  if (!item) throw new ApiError(404, 'النشاط غير موجود'); return item;
};
const create = async (data) => Activity.create(normalize(data));
const update = async (id, data) => { const item = await Activity.findByPk(id); if (!item) throw new ApiError(404, 'النشاط غير موجود'); return item.update(normalize(data)); };
const remove = async (id) => { const item = await Activity.findByPk(id); if (!item) throw new ApiError(404, 'النشاط غير موجود'); await item.destroy(); };
const DEFAULT_ACTIVITY_TYPES = [
  { name: 'رحلات يخت', name_ar: 'رحلات يخت', name_en: 'Yacht Trips' },
  { name: 'سفاري', name_ar: 'سفاري', name_en: 'Safari' },
  { name: 'غوص وأنشطة مائية', name_ar: 'غوص وأنشطة مائية', name_en: 'Diving & Water Activities' },
  { name: 'رحلات ثقافية', name_ar: 'رحلات ثقافية', name_en: 'Cultural Trips' },
  { name: 'مغامرات', name_ar: 'مغامرات', name_en: 'Adventure' },
];
const listTypes = async () => {
  const count = await ActivityType.count();
  if (!count) await ActivityType.bulkCreate(DEFAULT_ACTIVITY_TYPES, { ignoreDuplicates: true });
  return ActivityType.findAll({ order: [['name', 'ASC']] });
};
const createType = async (input) => {
  const data = typeof input === 'string' ? { name: input } : (input || {});
  const name = String(data.name || data.name_ar || data.name_en || '').trim();
  if (name.length < 2) throw new ApiError(400, 'اكتب اسم نوع النشاط بالعربية أو الإنجليزية');
  const found = await ActivityType.findOne({ where: { name } });
  if (found) throw new ApiError(400, 'نوع النشاط موجود بالفعل');
  return ActivityType.create({ ...data, name });
};
const addImages = async (activityId, files) => {
  const existing = await ActivityImage.count({ where: { activity_id: activityId } });
  if (!files?.length) throw new ApiError(400, 'اختر صورة واحدة على الأقل'); if (existing + files.length > 20) throw new ApiError(400, `يمكن رفع ${20 - existing} صورة إضافية فقط`);
  const uploaded = await Promise.all(files.map((file) => uploadToCloudinary(file, `travelaway/activities/${activityId}`)));
  return ActivityImage.bulkCreate(uploaded.map((image, index) => ({ activity_id: activityId, image_url: image.secure_url, display_order: existing + index })));
};
const removeImage = async (activityId, imageId) => { const image = await ActivityImage.findOne({ where: { id: imageId, activity_id: activityId } }); if (!image) throw new ApiError(404, 'الصورة غير موجودة'); await image.destroy(); const rows = await ActivityImage.findAll({ where: { activity_id: activityId }, order: [['display_order', 'ASC']] }); await Promise.all(rows.map((item, index) => item.update({ display_order: index }))); };
const reorderImages = async (activityId, order) => { const rows = await ActivityImage.findAll({ where: { activity_id: activityId } }); if (rows.length !== order.length || new Set(order).size !== rows.length || rows.some((item) => !order.includes(item.id))) throw new ApiError(400, 'ترتيب الصور غير صحيح'); await Promise.all(order.map((id, index) => ActivityImage.update({ display_order: index }, { where: { id, activity_id: activityId } }))); };
const addPeriod = async (activityId, data) => { if (data.valid_from > data.valid_to) throw new ApiError(400, 'تاريخ النهاية يجب أن يكون بعد البداية'); const rows = await ActivityPricePeriod.findAll({ where: { activity_id: activityId } }); const conflict = rows.find((item) => overlaps(data.valid_from, data.valid_to, item.valid_from, item.valid_to)); if (conflict) throw new ApiError(400, `فترة السعر تتداخل مع الفترة ${conflict.valid_from} إلى ${conflict.valid_to}`); return ActivityPricePeriod.create({ ...data, activity_id: activityId }); };
const removePeriod = async (id) => { const item = await ActivityPricePeriod.findByPk(id); if (!item) throw new ApiError(404, 'فترة السعر غير موجودة'); await item.destroy(); };
const addChildRule = async (activityId, data) => { if (Number(data.age_from) > Number(data.age_to)) throw new ApiError(400, 'عمر البداية يجب أن يكون قبل عمر النهاية'); const rows = await ActivityChildPriceRule.findAll({ where: { activity_id: activityId } }); if (rows.some((item) => overlaps(Number(data.age_from), Number(data.age_to), Number(item.age_from), Number(item.age_to)))) throw new ApiError(400, 'الفئة العمرية تتداخل مع فئة موجودة'); return ActivityChildPriceRule.create({ ...data, activity_id: activityId }); };
const removeChildRule = async (id) => { const item = await ActivityChildPriceRule.findByPk(id); if (!item) throw new ApiError(404, 'فئة الأطفال غير موجودة'); await item.destroy(); };
module.exports = { getAdminList, getAdmin, getPublicList, getPublic, create, update, remove, listTypes, createType, addImages, removeImage, reorderImages, addPeriod, removePeriod, addChildRule, removeChildRule };
