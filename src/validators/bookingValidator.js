const { body } = require('express-validator');

const createBookingRules = [
  body('hotel_id')
    .notEmpty().withMessage('الفندق مطلوب')
    .isInt({ min: 1 }).withMessage('الفندق غير صحيح'),
  body('room_type_id')
    .notEmpty().withMessage('نوع الغرفة مطلوب')
    .isInt({ min: 1 }).withMessage('نوع الغرفة غير صحيح'),
  body('board_type')
    .notEmpty().withMessage('نظام الإقامة مطلوب'),
  body('check_in')
    .notEmpty().withMessage('تاريخ الوصول مطلوب')
    .isISO8601().withMessage('صيغة تاريخ الوصول غير صحيحة (YYYY-MM-DD)'),
  body('check_out')
    .notEmpty().withMessage('تاريخ المغادرة مطلوب')
    .isISO8601().withMessage('صيغة تاريخ المغادرة غير صحيحة (YYYY-MM-DD)'),
  body('adults')
    .optional({ checkFalsy: true })
    .isInt({ min: 1 }).withMessage('عدد الكبار لازم يكون رقم أكبر من صفر'),
  body('children')
    .optional({ checkFalsy: true })
    .isInt({ min: 0 }).withMessage('عدد الأطفال لازم يكون رقم صحيح'),
  body('children_ages')
    .optional()
    .isArray().withMessage('أعمار الأطفال لازم تكون قائمة'),
  body('children_ages.*')
    .optional()
    .isInt({ min: 0, max: 12 }).withMessage('عمر كل طفل لازم يكون رقم بين 0 و12'),
];

module.exports = { createBookingRules };
