const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');

const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'لازم تسجل دخول الأول');
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (error) {
    throw new ApiError(401, 'الجلسة منتهية، سجل دخول تاني');
  }
};

module.exports = protect;
