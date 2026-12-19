const express = require('express');
const router = express.Router();

const packageController = require('../controllers/packageController');
const protect = require('../middleware/authMiddleware');

router.get('/hotel/:hotelId', protect, packageController.getPackagesByHotel);
router.post('/hotel/:hotelId', protect, packageController.createPackage);
router.put('/:id', protect, packageController.updatePackage);
router.delete('/:id', protect, packageController.deletePackage);

module.exports = router;
