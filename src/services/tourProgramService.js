const { Op } = require('sequelize');
const { randomUUID } = require('crypto');
const { TourProgram } = require('../models');
const ApiError = require('../utils/ApiError');

const CATEGORIES = ['international', 'cruise', 'nile', 'honeymoon', 'day_use', 'domestic', 'group']; // legacy values remain editable; no new admin sections are offered
const TRAVEL_MODES = ['air', 'sea'];
const cleanArray = (value) => Array.isArray(value) ? value.map((item) => typeof item === 'string' ? item.trim() : item).filter(Boolean) : [];
const slugify = (value) => String(value || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `program-${randomUUID().slice(0, 8)}`;
const normalize = (input = {}) => {
  const title = String(input.title || input.title_ar || input.title_en || '').trim();
  if (title.length < 2) throw new ApiError(400, 'اسم البرنامج مطلوب');
  if (input.category && !CATEGORIES.includes(input.category)) throw new ApiError(400, 'تصنيف البرنامج غير صحيح');
  const normalized = { ...input, title, category: CATEGORIES.includes(input.category) ? input.category : 'international' };
  if (input.travel_mode && !TRAVEL_MODES.includes(input.travel_mode)) throw new ApiError(400, 'وسيلة السفر غير صحيحة');
  normalized.travel_mode = input.travel_mode || (normalized.category === 'cruise' ? 'sea' : null);
  for (const key of ['gallery', 'itinerary', 'route_stops', 'program_notes', 'included_items', 'excluded_items', 'pricing_details']) normalized[key] = cleanArray(input[key]);
  normalized.builder_data = input.builder_data && typeof input.builder_data === 'object' && !Array.isArray(input.builder_data) ? input.builder_data : {};
  if (input.price_from !== undefined && input.price_from !== null && input.price_from !== '' && (!Number.isFinite(Number(input.price_from)) || Number(input.price_from) < 0)) throw new ApiError(400, 'السعر الابتدائي غير صحيح');
  if (input.duration_days !== undefined && input.duration_days !== null && input.duration_days !== '' && Number(input.duration_days) < 1) throw new ApiError(400, 'مدة البرنامج غير صحيحة');
  normalized.duration_days = input.duration_days === '' ? null : input.duration_days;
  normalized.duration_nights = input.duration_nights === '' ? null : input.duration_nights;
  normalized.price_from = input.price_from === '' ? null : input.price_from;
  normalized.slug = slugify(input.slug || input.title_en || input.title || input.title_ar);
  return normalized;
};

exports.CATEGORIES = CATEGORIES;
exports.TRAVEL_MODES = TRAVEL_MODES;
exports.listPublic = async (filters = {}) => {
  const where = { is_visible: true };
  if (CATEGORIES.includes(filters.category)) where.category = filters.category;
  if (TRAVEL_MODES.includes(filters.travel_mode)) where.travel_mode = filters.travel_mode;
  if (filters.section === 'packages') where.category = { [Op.in]: ['international', 'cruise'] };
  if (filters.section === 'nile') where.category = 'nile';
  if (filters.featured === 'true') where.is_featured = true;
  if (filters.search) where[Op.or] = [
    { title: { [Op.iLike]: `%${filters.search}%` } },
    { title_ar: { [Op.iLike]: `%${filters.search}%` } },
    { title_en: { [Op.iLike]: `%${filters.search}%` } },
    { destination: { [Op.iLike]: `%${filters.search}%` } },
    { destination_ar: { [Op.iLike]: `%${filters.search}%` } },
    { destination_en: { [Op.iLike]: `%${filters.search}%` } },
  ];
  return TourProgram.findAll({ where, order: [['is_featured', 'DESC'], ['created_at', 'DESC']] });
};
exports.getPublic = async (slug) => {
  const item = await TourProgram.findOne({ where: { [Op.or]: [{ slug }, ...(Number.isInteger(Number(slug)) ? [{ id: Number(slug) }] : [])], is_visible: true } });
  if (!item) throw new ApiError(404, 'البرنامج السياحي غير موجود');
  return item;
};
exports.listAdmin = () => TourProgram.findAll({ order: [['created_at', 'DESC']] });
exports.create = async (input) => {
  const data = normalize(input);
  const exists = await TourProgram.findOne({ where: { slug: data.slug } });
  if (exists) data.slug = `${data.slug}-${randomUUID().slice(0, 5)}`;
  return TourProgram.create(data);
};
exports.update = async (id, input) => {
  const item = await TourProgram.findByPk(id);
  if (!item) throw new ApiError(404, 'البرنامج السياحي غير موجود');
  const allowed = ['slug','title','title_ar','title_en','category','travel_mode','destination','destination_ar','destination_en','duration_days','duration_nights','departure_date','summary','summary_ar','summary_en','description','description_ar','description_en','cover_image','gallery','itinerary','route_stops','program_notes','included_items','excluded_items','pricing_details','source_document_url','source_document_name','price_from','currency','is_featured','is_visible'];
  const payload = Object.fromEntries(allowed.filter((key) => input[key] !== undefined).map((key) => [key, input[key]]));
  const data = normalize({ ...item.toJSON(), ...payload, slug: input.slug || item.slug });
  const conflict = await TourProgram.findOne({ where: { slug: data.slug, id: { [Op.ne]: id } } });
  if (conflict) throw new ApiError(409, 'رابط البرنامج مستخدم بالفعل');
  return item.update(data);
};
exports.remove = async (id) => {
  const item = await TourProgram.findByPk(id);
  if (!item) throw new ApiError(404, 'البرنامج السياحي غير موجود');
  await item.destroy();
};
