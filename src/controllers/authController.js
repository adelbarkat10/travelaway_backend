const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, 'الإيميل وكلمة السر مطلوبين');
  }

  const result = await authService.login(email, password);
  res.status(200).json(new ApiResponse(200, result, 'تم تسجيل الدخول بنجاح'));
});

const me = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, { admin: req.admin }, 'الجلسة صالحة'));
});

const changePassword = asyncHandler(async (req, res) => {
  const { current_password, new_password } = req.body;

  if (!current_password || !new_password) {
    throw new ApiError(400, 'كلمة السر الحالية والجديدة مطلوبتين');
  }
  if (new_password.length < 6) {
    throw new ApiError(400, 'كلمة السر الجديدة لازم تكون 6 أحرف على الأقل');
  }

  await authService.changePassword(req.admin.id, current_password, new_password);
  res.status(200).json(new ApiResponse(200, null, 'تم تغيير كلمة السر بنجاح'));
});

module.exports = { login, me, changePassword };
