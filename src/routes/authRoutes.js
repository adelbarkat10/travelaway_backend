const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const protect = require('../middleware/authMiddleware');
const rateLimit = require('../middleware/rateLimit');
const validate = require('../middleware/validate');
const { loginRules, changePasswordRules } = require('../validators/authValidator');

router.get('/me', protect, authController.me);
router.post('/login', rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: 'محاولات تسجيل دخول كثيرة. حاول بعد 15 دقيقة.' }), loginRules, validate, authController.login);
router.put('/change-password', protect, changePasswordRules, validate, authController.changePassword);

module.exports = router;
