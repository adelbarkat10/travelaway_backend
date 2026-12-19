/**
 * بدل ما نكتب try/catch جوه كل controller async، بنلف الدالة بـ asyncHandler.
 * لو حصل أي خطأ جوه الدالة، هو بياخده تلقائي ويبعته لـ errorHandler
 * (اللي هنعمله في middleware/errorHandler.js) بدل ما السيرفر يقع.
 *
 * الاستخدام:
 * router.get('/hotels', asyncHandler(hotelController.getAllHotels));
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
