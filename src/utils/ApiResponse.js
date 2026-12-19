/**
 * شكل ثابت لكل response ناجح في المشروع، عشان أي حد
 * هيستخدم الـ API (الفرونت اند مثلاً) يلاقي نفس الشكل دايماً:
 * { success: true, message: "...", data: {...} }
 */
class ApiResponse {
  constructor(statusCode, data, message = 'تم بنجاح') {
    this.statusCode = statusCode;
    this.success = statusCode < 400;
    this.message = message;
    this.data = data;
  }
}

module.exports = ApiResponse;
