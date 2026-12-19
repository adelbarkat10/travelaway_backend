/**
 * بيحوّل رقم مصري بصيغة محلية (بيبدأ بصفر) لصيغة دولية بكود الدولة،
 * عشان رابط واتساب يشتغل صح حتى لو الأدمن كتب الرقم بالشكل
 * اللي متعود عليه (01xxxxxxxxx) بدل الصيغة الدولية.
 */
const normalizePhoneNumber = (phoneNumber) => {
  const digitsOnly = phoneNumber.replace(/\D/g, '');

  // لو الرقم بيبدأ بصفر (صيغة محلية مصرية)، نشيل الصفر ونحط كود مصر
  if (digitsOnly.startsWith('0')) {
    return `20${digitsOnly.slice(1)}`;
  }

  return digitsOnly;
};

/**
 * بيولّد رابط واتساب (wa.me) فيه رسالة جاهزة بكل بيانات الحجز،
 * عشان لما الزائر يدوس "احجز عبر واتساب" تفتحله محادثة فيها كل
 * التفاصيل من غير ما هو يكتب حاجة.
 */
const buildWhatsAppLink = ({
  phoneNumber,
  hotelName,
  roomName,
  checkIn,
  checkOut,
  nights,
  boardType,
  adults,
  children,
  totalPrice,
}) => {
  const cleanNumber = normalizePhoneNumber(phoneNumber);

  const messageLines = [
    roomName ? `الغرفة: ${roomName}` : null,
    `مرحباً، عايز أحجز في ${hotelName}`,
    `من ${checkIn} إلى ${checkOut} (${nights} ليالي)`,
    boardType ? `نظام الإقامة: ${boardType}` : null,
    `عدد الكبار: ${adults}${children ? ` - عدد الأطفال: ${children}` : ''}`,
    totalPrice ? `الإجمالي التقريبي: ${totalPrice} جنيه` : null,
  ].filter(Boolean); // بنشيل أي سطر فاضي (null) قبل ما نجمعهم

  const message = messageLines.join('\n');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
};

module.exports = { buildWhatsAppLink, normalizePhoneNumber };
