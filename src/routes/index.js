const express = require('express');
const router = express.Router();

const destinationRoutes = require('./destinationRoutes');
const hotelRoutes = require('./hotelRoutes');
const authRoutes = require('./authRoutes');
const bookingRoutes = require('./bookingRoutes');
const roomTypeRoutes = require('./roomTypeRoutes');
const priceExcelRoutes = require('./priceExcelRoutes');
const settingsRoutes = require('./settingsRoutes');
const packageRoutes = require('./packageRoutes');
const activityRoutes = require('./activityRoutes');
const leadRoutes = require('./leadRoutes');
const tourProgramRoutes = require('./tourProgramRoutes');

router.use('/destinations', destinationRoutes);
router.use('/hotels', hotelRoutes);
router.use('/auth', authRoutes);
router.use('/bookings', bookingRoutes);
router.use('/room-types', roomTypeRoutes);
router.use('/prices', priceExcelRoutes);
router.use('/settings', settingsRoutes);
router.use('/packages', packageRoutes);
router.use('/activities', activityRoutes);
router.use('/leads', leadRoutes);
router.use('/tour-programs', tourProgramRoutes);

module.exports = router;
