const settingsService = require('../services/settingsService');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');

const getSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.getSettings();
  const payload = settings.toJSON();
  // The public activities checkout needs the same company WhatsApp fallback as hotel bookings.
  if (!payload.whatsapp_number) payload.whatsapp_number = process.env.DEFAULT_WHATSAPP_NUMBER || null;
  res.status(200).json(new ApiResponse(200, payload));
});

const updateSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.updateSettings(req.body);
  res.status(200).json(new ApiResponse(200, settings, 'تم حفظ الإعدادات بنجاح'));
});

module.exports = { getSettings, updateSettings };
