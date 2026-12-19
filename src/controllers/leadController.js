const leadService = require('../services/leadService');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');

const createLead = asyncHandler(async (req, res) => {
  const lead = await leadService.create(req.body);

  res.status(201).json(new ApiResponse(
    201,
    { id: lead.id, service_type: lead.service_type },
    'تم تسجيل طلبك بنجاح',
  ));
});

const getLeads = asyncHandler(async (req, res) => {
  const leads = await leadService.list(req.query);
  res.status(200).json(new ApiResponse(200, leads));
});

const updateLead = asyncHandler(async (req, res) => {
  const lead = await leadService.update(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, lead, 'تم تحديث الطلب'));
});

module.exports = { createLead, getLeads, updateLead };
