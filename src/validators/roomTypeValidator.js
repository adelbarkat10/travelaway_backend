const { body } = require('express-validator');
const { BOARD_TYPES } = require('../models/RoomPricing');

const createRoomTypeRules = [
  body().custom((value) => {
    const hasName = [value?.name, value?.name_ar, value?.name_en].some((item) => typeof item === 'string' && item.trim().length >= 2);
    if (!hasName) throw new Error('اسم نوع الغرفة مطلوب بالعربية أو الإنجليزية على الأقل');
    return true;
  }),
  body('name').optional({ checkFalsy: true }).isLength({ min: 2, max: 180 }),
  body('name_ar').optional({ checkFalsy: true }).isLength({ min: 2, max: 180 }),
  body('name_en').optional({ checkFalsy: true }).isLength({ min: 2, max: 180 }),
  body('note_ar').optional({ nullable: true }).isString().isLength({ max: 500 }),
  body('note_en').optional({ nullable: true }).isString().isLength({ max: 500 }),
  body('amenities_ar').optional().isArray().withMessage('مميزات الغرفة بالعربية يجب أن تكون قائمة'),
  body('amenities_en').optional().isArray().withMessage('مميزات الغرفة بالإنجليزية يجب أن تكون قائمة'),
  body('max_adults')
    .optional({ checkFalsy: true })
    .isInt({ min: 1 }).withMessage('عدد الكبار لازم يكون رقم أكبر من صفر'),
  body('max_children')
    .optional({ checkFalsy: true })
    .isInt({ min: 0 }).withMessage('عدد الأطفال لازم يكون رقم صحيح'),
  body('room_category')
    .optional()
    .isIn(['single', 'double', 'triple', 'custom']).withMessage('نوع الغرفة غير صحيح'),
  body('child_policies')
    .optional()
    .isArray().withMessage('سياسة الأطفال يجب أن تكون قائمة'),
];

const setPricingRules = [
  body('board_type')
    .trim()
    .notEmpty().withMessage('نظام الإقامة مطلوب')
    .isLength({ max: 80 }).withMessage('اسم نظام الإقامة طويل جدًا'),
  body('price_per_night')
    .notEmpty().withMessage('السعر مطلوب')
    .isFloat({ min: 0 }).withMessage('السعر لازم يكون رقم أكبر من أو يساوي صفر'),
  body('valid_from')
    .notEmpty().withMessage('تاريخ بداية الصلاحية مطلوب')
    .isISO8601().withMessage('صيغة تاريخ البداية غير صحيحة (YYYY-MM-DD)'),
  body('valid_to')
    .notEmpty().withMessage('تاريخ نهاية الصلاحية مطلوب')
    .isISO8601().withMessage('صيغة تاريخ النهاية غير صحيحة (YYYY-MM-DD)'),
  body('extra_child_price')
    .optional({ checkFalsy: true })
    .isFloat({ min: 0 }).withMessage('سعر الطفل الإضافي لازم يكون رقم أكبر من أو يساوي صفر'),
];

module.exports = { createRoomTypeRules, setPricingRules };
