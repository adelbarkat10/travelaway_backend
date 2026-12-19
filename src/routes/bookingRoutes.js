const express = require('express');
const router = express.Router();

const bookingController = require('../controllers/bookingController');
const protect = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { createBookingRules } = require('../validators/bookingValidator');

router.post('/', createBookingRules, validate, bookingController.createBooking);

router.get('/', protect, bookingController.getAllBookings);
router.patch('/:id/status', protect, bookingController.updateBookingStatus);

module.exports = router;
