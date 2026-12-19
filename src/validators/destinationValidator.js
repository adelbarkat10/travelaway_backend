const { body } = require('express-validator');

const createDestinationRules = [
  body().custom((value) => {
    const hasName = [value?.name, value?.name_ar, value?.name_en].some((item) => typeof item === 'string' && item.trim().length >= 2);
    if (!hasName) throw new Error('اكتب اسم الوجهة بالعربية أو الإنجليزية على الأقل');
    return true;
  }),
  body('name').optional({ checkFalsy: true }).isLength({ min: 2, max: 160 }),
  body('name_ar').optional({ checkFalsy: true }).isLength({ min: 2, max: 160 }),
  body('name_en').optional({ checkFalsy: true }).isLength({ min: 2, max: 160 }),
  body('description_ar').optional({ nullable: true }).isString().isLength({ max: 5000 }),
  body('description_en').optional({ nullable: true }).isString().isLength({ max: 5000 }),
  body('image_url').optional({ checkFalsy: true }).isURL().withMessage('رابط الصورة غير صحيح'),
];

module.exports = { createDestinationRules };
