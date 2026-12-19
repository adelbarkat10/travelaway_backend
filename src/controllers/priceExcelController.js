const priceExcelService = require('../services/priceExcelService');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

const exportPrices = asyncHandler(async (req, res) => {
  const buffer = await priceExcelService.exportPricesToExcel();

  // هنا مش برجع JSON زي كل الـ endpoints التانية — برجع الملف نفسه
  // عشان المتصفح ينزّله مباشرة لما يدوس على الزرار
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader('Content-Disposition', 'attachment; filename=travelaway-prices.xlsx');
  res.send(buffer);
});

const importPrices = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'لازم ترفع ملف Excel');
  }

  const result = await priceExcelService.importPricesFromExcel(req.file.buffer);
  res.status(200).json(
    new ApiResponse(200, result, `تم تحديث ${result.updatedCount} سعر من أصل ${result.totalRows}`)
  );
});

module.exports = { exportPrices, importPrices };
