const multer = require('multer');
const ApiError = require('../utils/ApiError');
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'application/pdf') return cb(new ApiError(400, 'ارفع ملف PDF فقط'));
    cb(null, true);
  },
});
upload.validatePdf = (req, res, next) => {
  const file = req.file;
  if (!file || !Buffer.isBuffer(file.buffer) || file.buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
    return next(new ApiError(400, 'ملف PDF غير صالح'));
  }
  next();
};
module.exports = upload;
