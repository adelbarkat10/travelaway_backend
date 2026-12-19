/**
 * كلاس مخصص للأخطاء بدل ما نرمي Error عادي في كل مكان.
 * بيخلينا نحدد statusCode واضح لكل نوع خطأ (404، 400، 401...)
 *
 * الاستخدام: throw new ApiError(404, 'الفندق غير موجود');
 */
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.success = false;
  }
}

module.exports = ApiError;
