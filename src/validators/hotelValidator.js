const { body } = require('express-validator');

const childPolicyRules = [
  body('child_free_age_limit').optional({ checkFalsy: true }).isInt({ min: 0, max: 12 }),
  body('child_1_free_age_limit').optional({ checkFalsy: true }).isInt({ min: 0, max: 12 }),
  body('child_2_free_age_limit').optional({ checkFalsy: true }).isInt({ min: 0, max: 12 }),
  body('child_surcharge_percentage').optional({ checkFalsy: true }).isFloat({ min: 0, max: 100 }),
];

const localizedTextRules = [
  body('name').optional({ checkFalsy: true }).isLength({ min: 2, max: 180 }),
  body('name_ar').optional({ checkFalsy: true }).isLength({ min: 2, max: 180 }),
  body('name_en').optional({ checkFalsy: true }).isLength({ min: 2, max: 180 }),
  body('description_ar').optional({ nullable: true }).isString().isLength({ max: 10000 }),
  body('description_en').optional({ nullable: true }).isString().isLength({ max: 10000 }),
  body('address_ar').optional({ nullable: true }).isString().isLength({ max: 255 }),
  body('address_en').optional({ nullable: true }).isString().isLength({ max: 255 }),
];

const createHotelRules = [
  body().custom((value) => {
    if (![value?.name, value?.name_ar, value?.name_en].some((item) => typeof item === 'string' && item.trim().length >= 2)) throw new Error('اكتب اسم الفندق بالعربية أو الإنجليزية على الأقل');
    return true;
  }),
  ...localizedTextRules,
  body('destination_id').notEmpty().isInt({ min: 1 }).withMessage('الوجهة غير صحيحة'),
  body('stars').optional({ checkFalsy: true }).isInt({ min: 1, max: 5 }),
  body('whatsapp_number').optional({ checkFalsy: true }).matches(/^\d{10,15}$/),
  body('latitude').optional({ checkFalsy: true }).isFloat({ min: -90, max: 90 }),
  body('longitude').optional({ checkFalsy: true }).isFloat({ min: -180, max: 180 }),
  ...childPolicyRules,
];

const updateHotelRules = [
  ...localizedTextRules,
  body('stars').optional({ checkFalsy: true }).isInt({ min: 1, max: 5 }),
  body('whatsapp_number').optional({ checkFalsy: true }).matches(/^\d{10,15}$/),
  body('latitude').optional({ checkFalsy: true }).isFloat({ min: -90, max: 90 }),
  body('longitude').optional({ checkFalsy: true }).isFloat({ min: -180, max: 180 }),
  ...childPolicyRules,
];

module.exports = { createHotelRules, updateHotelRules };
