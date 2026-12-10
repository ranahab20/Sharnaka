export const DELIVERY_TIMES = ["صباحاً (9:00 ص - 12:00 م)", "ظهراً (12:00 م - 4:00 م)", "مساءً (4:00 م - 8:00 م)"];

// Syrian mobile: 09XXXXXXXX, 9639XXXXXXXX or +9639XXXXXXXX.
const PHONE_PATTERN = /^(\+?963|0)?9\d{8}$/;

// Returns { field: message } for the delivery form. Empty object = valid.
export function validateDelivery(values) {
  const errors = {};
  if (!values.governorate) errors.governorate = "اختاري المحافظة.";
  if (!values.deliveryAreaId) errors.deliveryAreaId = "اختاري المنطقة.";
  if (!values.detailedAddress.trim()) errors.detailedAddress = "أدخلي العنوان التفصيلي المطلوب.";
  if (!values.recipientName.trim()) errors.recipientName = "أدخلي اسم المستلمة.";
  const phone = values.deliveryPhone.replace(/[\s-]/g, "");
  if (!phone) errors.deliveryPhone = "أدخلي رقم الهاتف.";
  else if (!PHONE_PATTERN.test(phone)) errors.deliveryPhone = "رقم غير مكتمل. أدخلي رقم هاتف صالحاً ثم حاولي مجدداً.";
  return errors;
}
