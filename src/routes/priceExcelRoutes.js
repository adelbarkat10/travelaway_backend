const express = require('express');
const router = express.Router();

const priceExcelController = require('../controllers/priceExcelController');
const protect = require('../middleware/authMiddleware');
const uploadExcel = require('../middleware/excelUploadMiddleware');

router.get('/export', protect, priceExcelController.exportPrices);
router.post('/import', protect, uploadExcel.single('file'), priceExcelController.importPrices);

module.exports = router;
