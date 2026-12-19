const service = require('../services/tourProgramService');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
exports.listPublic = asyncHandler(async (req, res) => res.status(200).json(new ApiResponse(200, await service.listPublic(req.query))));
exports.getPublic = asyncHandler(async (req, res) => res.status(200).json(new ApiResponse(200, await service.getPublic(req.params.slug))));
exports.listAdmin = asyncHandler(async (req, res) => res.status(200).json(new ApiResponse(200, await service.listAdmin())));
exports.create = asyncHandler(async (req, res) => res.status(201).json(new ApiResponse(201, await service.create(req.body), 'تم إضافة البرنامج السياحي')));
exports.update = asyncHandler(async (req, res) => res.status(200).json(new ApiResponse(200, await service.update(req.params.id, req.body), 'تم تحديث البرنامج السياحي')));
exports.remove = asyncHandler(async (req, res) => { await service.remove(req.params.id); res.status(200).json(new ApiResponse(200, null, 'تم حذف البرنامج السياحي')); });


// Upload local tour-program cover/gallery images to the configured image storage.
const uploadToCloudinary = require('../utils/uploadToCloudinary');
const cloudinary = require('../config/cloudinary');
const ApiError = require('../utils/ApiError');
const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');

exports.uploadImages = asyncHandler(async (req, res) => {
  const files = Array.isArray(req.files) ? req.files : [];
  if (!files.length) throw new ApiError(400, 'اختر صورة واحدة على الأقل');

  const config = cloudinary.config();
  const cloudinaryReady = Boolean(config.cloud_name && config.api_key && config.api_secret);
  let uploaded;

  if (cloudinaryReady) {
    uploaded = await Promise.all(files.map((file) => uploadToCloudinary(file, 'travelaway/tour-programs')));
    uploaded = uploaded.map((image) => ({ url: image.secure_url, public_id: image.public_id, width: image.width, height: image.height }));
  } else {
    // Local development fallback: keep uploaded images under back/uploads so /uploads can serve them.
    const uploadDirectory = path.join(__dirname, '..', '..', 'uploads', 'tour-programs');
    await fs.mkdir(uploadDirectory, { recursive: true });
    const extensions = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
    uploaded = await Promise.all(files.map(async (file) => {
      const extension = extensions[file.mimetype];
      if (!extension || !Buffer.isBuffer(file.buffer)) throw new ApiError(400, 'صيغة الصورة غير مدعومة');
      const filename = `${randomUUID()}${extension}`;
      await fs.writeFile(path.join(uploadDirectory, filename), file.buffer, { flag: 'wx' });
      return { url: `/uploads/tour-programs/${filename}`, public_id: filename, width: null, height: null };
    }));
  }

  res.status(200).json(new ApiResponse(200, uploaded, 'تم رفع الصور بنجاح'));
});

// Upload the original PDF brochure and keep it available for download.
exports.uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'اختر ملف PDF');
  const directory = path.join(__dirname, '..', '..', 'uploads', 'program-documents');
  await fs.mkdir(directory, { recursive: true });
  const filename = `${randomUUID()}.pdf`;
  await fs.writeFile(path.join(directory, filename), req.file.buffer, { flag: 'wx' });
  res.status(200).json(new ApiResponse(200, { url: `/uploads/program-documents/${filename}`, name: req.file.originalname }, 'تم رفع ملف البرنامج'));
});
