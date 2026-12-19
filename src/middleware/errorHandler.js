const ApiError = require('../utils/ApiError');

const errorHandler = (err, req, res, next) => {
  const knownClientError = err instanceof ApiError || (Number.isInteger(err.status) && err.status >= 400 && err.status < 500);
  const statusCode = err instanceof ApiError ? err.statusCode : (knownClientError ? err.status : 500);
  const isProduction = process.env.NODE_ENV === 'production';
  const message = statusCode >= 500 && isProduction
    ? 'حدث خطأ غير متوقع. حاول مرة أخرى لاحقًا.'
    : (err.message || 'حصل خطأ غير متوقع في السيرفر');

  if (!isProduction || statusCode >= 500) console.error(err);

  res.status(statusCode).json({
    success: false,
    message,
    ...(isProduction ? {} : { error: err.name }),
  });
};

module.exports = errorHandler;
