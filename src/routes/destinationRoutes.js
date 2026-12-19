const express = require('express');
const router = express.Router();

const destinationController = require('../controllers/destinationController');
const protect = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const upload = require('../middleware/uploadMiddleware');
const { createDestinationRules } = require('../validators/destinationValidator');

router.get('/', destinationController.getAllDestinations);
router.get('/:id', destinationController.getDestinationById);

router.post('/', protect, createDestinationRules, validate, destinationController.createDestination);
router.put('/:id', protect, destinationController.updateDestination);
router.delete('/:id', protect, destinationController.deleteDestination);
router.post('/:id/image', protect, upload.single('image'), upload.validateImages, destinationController.uploadDestinationImage);

module.exports = router;
