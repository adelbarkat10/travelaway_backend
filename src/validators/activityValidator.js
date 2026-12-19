const { body } = require('express-validator');
const textList = (key) => body(key).optional().isArray().withMessage(`${key} يجب أن يكون قائمة`).custom((items) => {
  if (items.some((item) => typeof item !== 'string' || item.trim().length > 80)) throw new Error('كل عنصر يجب ألا يزيد عن 80 حرفًا');
  return true;
});
const localizedFields = [
  ...['title_ar', 'title_en', 'short_description_ar', 'short_description_en', 'description_ar', 'description_en', 'category_ar', 'category_en', 'pickup_point_ar', 'pickup_point_en'].map((field) => body(field).optional({ nullable: true }).isString().isLength({ max: field.includes('description') ? 10000 : 300 })),
];
const localizedLists = ['included_items_ar', 'included_items_en', 'excluded_items_ar', 'excluded_items_en', 'bring_items_ar', 'bring_items_en', 'important_notes_ar', 'important_notes_en'];
const activityRules = [
  body().custom((value) => {
    if (![value?.title, value?.title_ar, value?.title_en].some((item) => typeof item === 'string' && item.trim().length >= 2)) throw new Error('اكتب اسم النشاط بالعربية أو الإنجليزية على الأقل');
    return true;
  }),
  body('title').optional({ checkFalsy: true }).isLength({ min: 2, max: 180 }),
  ...localizedFields,
  ...localizedLists.map((field) => body(field).optional().isArray().withMessage(`${field} يجب أن تكون قائمة`)),
  body('destination_id').isInt({ min: 1 }).withMessage('اختر الوجهة'),
  body('activity_type_id').isInt({ min: 1 }).withMessage('اختر نوع النشاط'), body('duration_hours').isFloat({ gt: 0 }).withMessage('مدة النشاط يجب أن تكون أكبر من صفر'),
  body('adult_price').isFloat({ min: 0 }).withMessage('سعر البالغ غير صحيح'), body('operating_days').isArray({ min: 1 }).withMessage('اختر يوم تشغيل واحد على الأقل'),
  body('operating_days.*').isInt({ min: 0, max: 6 }), body('adult_min_age').optional().isInt({ min: 1, max: 18 }),
  textList('included_items'), textList('excluded_items'), textList('bring_items'),
];
const pricePeriodRules = [body('valid_from').isISO8601(), body('valid_to').isISO8601(), body('adult_price').isFloat({ min: 0 })];
const childRuleRules = [body('age_from').isFloat({ min: 0, max: 17.99 }), body('age_to').isFloat({ min: 0, max: 17.99 }), body('price').isFloat({ min: 0 })];
module.exports = { activityRules, pricePeriodRules, childRuleRules };
