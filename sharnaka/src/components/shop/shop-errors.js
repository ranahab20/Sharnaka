import { getErrorMessage } from "../../lib/errors";

// Cart, checkout and rental messages that lib/errors.js does not translate yet.
// Checked first; everything else falls through to getErrorMessage.
const SHOP_MESSAGES = [
  [/already in your cart|already exists in your cart/i, "هذه القطعة موجودة في السلة مسبقاً."],
  [/subscription plan is already in your cart/i, "هذه الباقة موجودة في السلة لهذا الطفل مسبقاً."],
  [/reserved by another checkout|already reserved/i, "هذه القطعة محجوزة مؤقتاً في طلب آخر. حاولي لاحقاً."],
  [/is not for sale/i, "هذه القطعة غير متاحة للشراء."],
  [/not available for rent/i, "هذه القطعة غير متاحة للإيجار."],
  [/booked for rental/i, "هذه القطعة محجوزة للإيجار ولا يمكن شراؤها حالياً."],
  [/(clothing item|item).*(not|no longer) available/i, "هذه القطعة لم تعد متاحة."],
  [/already (booked|reserved) during these dates/i, "القطعة محجوزة في هذه التواريخ، اختاري تواريخ أخرى."],
  [/start date cannot be in the past/i, "لا يمكن أن يبدأ الإيجار في تاريخ مضى."],
  [/end date must be after/i, "تاريخ الإرجاع يجب أن يكون بعد تاريخ الاستلام أو في نفس اليوم."],
  [/cannot exceed \d+ days/i, "مدة الإيجار لا يمكن أن تتجاوز 14 يوماً."],
  [/start date and end date are required|rental dates are required/i, "يرجى اختيار تاريخ الاستلام وتاريخ الإرجاع."],
  [/invalid rental dates/i, "تواريخ الإيجار غير صحيحة."],
  [/your cart is empty/i, "السلة فارغة."],
  [/already have a pending checkout/i, "لديك طلب قيد الدفع بالفعل. أكملي دفعه أولاً."],
  [/checkout has expired/i, "انتهت صلاحية الطلب. أضيفي القطع إلى السلة من جديد."],
  [/checkout is not pending|already been processed/i, "تمت معالجة هذا الطلب مسبقاً."],
  [/checkout conflict|please try again/i, "حدث تعارض أثناء إنشاء الطلب، حاولي مرة أخرى."],
  [/delivery area, recipient name, phone and detailed address are required/i, "يرجى تعبئة معلومات التوصيل كاملة."],
  [/delivery area not found/i, "منطقة التوصيل غير متاحة، اختاري منطقة أخرى."],
  [/only parents can/i, "إتمام الطلبات متاح لحسابات الأهل فقط."],
  [/reservations? (are|is) no longer valid|reservation has expired/i, "انتهت مدة حجز القطع في هذا الطلب. أضيفيها إلى السلة من جديد."],
];

function rawMessage(error) {
  const message = error?.response?.data?.message;
  if (Array.isArray(message)) return message.join(", ");
  return message ? String(message) : "";
}

// Arabic message for cart, checkout and rental errors.
export function shopErrorMessage(error, fallback) {
  const text = rawMessage(error);
  if (text) {
    const match = SHOP_MESSAGES.find(([pattern]) => pattern.test(text));
    if (match) return match[1];
  }
  return getErrorMessage(error, fallback);
}

// True when the backend says the user already has a pending checkout.
export function isPendingCheckoutError(error) {
  return /already have a pending checkout/i.test(rawMessage(error));
}
