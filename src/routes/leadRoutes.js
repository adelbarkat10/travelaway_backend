const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const rateLimit = require('../middleware/rateLimit');
const controller = require('../controllers/leadController');
router.post('/', rateLimit({ windowMs: 15 * 60 * 1000, max: 8, message: 'طلبات كثيرة. حاول مرة أخرى بعد قليل.' }), controller.createLead);
router.get('/', protect, controller.getLeads);
router.patch('/:id', protect, controller.updateLead);
module.exports = router;
