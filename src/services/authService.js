const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { Admin } = require('../models');
const ApiError = require('../utils/ApiError');

const login = async (email, password) => {
  const admin = await Admin.findOne({ where: { email } });

  if (!admin) {
    throw new ApiError(401, 'الإيميل أو كلمة السر غير صحيحة');
  }

  const isPasswordValid = await admin.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'الإيميل أو كلمة السر غير صحيحة');
  }

  const token = jwt.sign(
    { id: admin.id, email: admin.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

  return {
    token,
    admin: { id: admin.id, name: admin.name, email: admin.email },
  };
};

const changePassword = async (adminId, currentPassword, newPassword) => {
  const admin = await Admin.findByPk(adminId);
  if (!admin) {
    throw new ApiError(404, 'الحساب غير موجود');
  }

  const isCurrentPasswordValid = await admin.comparePassword(currentPassword);
  if (!isCurrentPasswordValid) {
    throw new ApiError(401, 'كلمة السر الحالية غير صحيحة');
  }

  const newPasswordHash = await bcrypt.hash(newPassword, 10);
  await admin.update({ password_hash: newPasswordHash });
};

module.exports = { login, changePassword };
