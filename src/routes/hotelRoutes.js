const express = require('express');
const router = express.Router();

const hotelController = require('../controllers/hotelController');
const protect = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const validate = require('../middleware/validate');
const { createHotelRules, updateHotelRules } = require('../validators/hotelValidator');

router.get('/destination/:destinationId', hotelController.getHotelsByDestination);
router.get('/:id/admin', protect, hotelController.getHotelDetailsForAdmin);
router.get('/:id', hotelController.getHotelDetails);

// قائمة كل الفنادق (للوحة الإدارة فقط — لازم تيجي بعد المسارات
// العامة اللي فيها :id عشان الأدمن ميتفسرش كـ hotel id بالغلط)
router.get('/', protect, hotelController.getAllHotelsForAdmin);

router.post('/', protect, createHotelRules, validate, hotelController.createHotel);
router.put('/:id', protect, updateHotelRules, validate, hotelController.updateHotel);
router.delete('/:id', protect, hotelController.deleteHotel);

router.post(
  '/:id/images',
  protect,
  upload.array('images', 20),
  upload.validateImages,
  hotelController.uploadHotelImages
);

router.post('/:id/amenities', protect, hotelController.addHotelAmenities);
router.delete('/:id/amenities/:amenityId', protect, hotelController.deleteHotelAmenity);

module.exports = router;
