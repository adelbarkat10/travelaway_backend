const { body } = require('express-validator');

const loginRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('الإيميل مطلوب')
    .isEmail().withMessage('صيغة الإيميل غير صحيحة'),
  body('password')
    .notEmpty().withMessage('كلمة السر مطلوبة'),
];

const changePasswordRules = [
  body('current_password')
    .notEmpty().withMessage('كلمة السر الحالية مطلوبة'),
  body('new_password')
    .notEmpty().withMessage('كلمة السر الجديدة مطلوبة')
    .isLength({ min: 6 }).withMessage('كلمة السر الجديدة لازم تكون 6 أحرف على الأقل'),
];

module.exports = { loginRules, changePasswordRules };
