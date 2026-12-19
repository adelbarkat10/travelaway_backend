const express = require('express');
const router = express.Router();

const roomTypeController = require('../controllers/roomTypeController');
const protect = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const validate = require('../middleware/validate');
const multer = require('multer');
const spreadsheetUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 1 } });
const { createRoomTypeRules, setPricingRules } = require('../validators/roomTypeValidator');

router.get('/hotel/:hotelId', protect, roomTypeController.getRoomTypesByHotel);
router.get('/excel/template', protect, roomTypeController.downloadRoomRatesTemplate);
router.post('/excel/preview', protect, spreadsheetUpload.single('file'), roomTypeController.previewRoomRatesImport);
router.post('/excel/import', protect, spreadsheetUpload.single('file'), roomTypeController.commitRoomRatesImport);
router.post('/hotel/:hotelId/bulk', protect, roomTypeController.createRoomTypesBulk);
router.post('/hotel/:hotelId', protect, createRoomTypeRules, validate, roomTypeController.createRoomType);
router.put('/:id', protect, roomTypeController.updateRoomType);
router.delete('/:id', protect, roomTypeController.deleteRoomType);
router.post('/:id/images', protect, upload.array('images', 10), upload.validateImages, roomTypeController.uploadRoomImages);

router.post('/:id/pricing', protect, setPricingRules, validate, roomTypeController.setRoomPricing);
router.put('/pricing/:id', protect, setPricingRules, validate, roomTypeController.updateRoomPricing);
router.delete('/pricing/:id', protect, roomTypeController.deleteRoomPricing);

module.exports = router;
