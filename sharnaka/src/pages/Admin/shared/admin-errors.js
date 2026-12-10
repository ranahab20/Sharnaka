import { getErrorMessage } from "../../../lib/errors";

// Backend messages from admin-only routes that lib/errors.js does not know.
// Checked first; anything else falls back to getErrorMessage.
const ADMIN_MESSAGES = [
  [/already booked during these dates/i, "القطعة محجوزة في هذه التواريخ، اختاري تواريخ أخرى."],
  [/reserved by a pending checkout/i, "القطعة محجوزة مؤقتاً في طلب دفع لم يكتمل بعد."],
  [/not available for rent/i, "هذه القطعة غير متاحة للإيجار."],
  [/clothing item is not available/i, "هذه القطعة غير متاحة حالياً."],
  [/rental period cannot exceed (\d+) days/i, "مدة الإيجار لا يمكن أن تتجاوز 14 يوماً."],
  [/start date cannot be in the past/i, "تاريخ الاستلام لا يمكن أن يكون في الماضي."],
  [/end date must be after/i, "تاريخ الإرجاع يجب أن يكون بعد تاريخ الاستلام أو في نفس اليوم."],
  [/invalid rental dates/i, "تواريخ الإيجار غير صحيحة."],
  [/rentals can only be created for customers/i, "يمكن إنشاء الإيجار للعميلات فقط."],
  [/customer not found/i, "العميلة غير موجودة."],
  [/only booked \(pending\) rentals can be cancelled/i, "يمكن إلغاء الحجوزات بحالة «محجوز» فقط."],
  [/belongs to an unpaid checkout/i, "هذا الإيجار مرتبط بطلب دفع لم يكتمل بعد."],
  [/rental (status )?(has )?changed/i, "تغيرت حالة الإيجار، يرجى تحديث الصفحة والمحاولة مجدداً."],
  [/cannot be (activated|returned)|only (pending|active)/i, "لا يمكن تنفيذ هذا الإجراء على الإيجار بحالته الحالية."],
  [/subscription is not active/i, "الاشتراك غير فعّال."],
  [/subscription has expired/i, "انتهى الاشتراك، لا يمكن إنشاء بوكسات جديدة."],
  [/all monthly subscription boxes have already been created/i, "تم إنشاء جميع بوكسات هذا الاشتراك."],
  [/previous box must be returned/i, "يجب إرجاع البوكس السابق قبل إنشاء بوكس جديد."],
  [/monthly payment record not found/i, "لا توجد دفعة شهرية لهذه الدورة."],
  [/monthly subscription payment must be completed/i, "يجب دفع القسط الشهري قبل إنشاء هذا البوكس."],
  [/exceeds the subscription plan limit/i, "عدد القطع أكبر من الحد المسموح في الباقة."],
  [/(do not exist or are not available|no longer available)/i, "بعض القطع المختارة لم تعد متاحة."],
  [/duplicate clothing item/i, "لا يمكن اختيار القطعة نفسها مرتين."],
  [/only delivered boxes can be returned/i, "يمكن إرجاع البوكسات المسلّمة فقط."],
  [/must have a scheduled pickup/i, "يجب جدولة استلام البوكس من العميلة قبل تسجيل إرجاعه."],
  [/box status changed/i, "تغيرت حالة البوكس، يرجى المحاولة مجدداً."],
  [/(only|cannot).*(ship|deliver)|must be (preparing|shipped)/i, "لا يمكن تنفيذ هذا الإجراء على البوكس بحالته الحالية."],
  [/exchange cannot be changed/i, "لا يمكن تغيير طلب الاستبدال بحالته الحالية."],
  [/exchange status changed/i, "تغيرت حالة طلب الاستبدال، يرجى المحاولة مجدداً."],
  [/purchase cannot be changed|cannot be changed to/i, "لا يمكن نقل الطلب إلى هذه الحالة."],
  [/trade-?in.*(already|not pending|cannot)/i, "تمت مراجعة طلب البيع مسبقاً."],
  [/password must contain/i, "كلمة المرور يجب أن تحتوي على حرف كبير وحرف صغير ورقم."],
];

function backendMessage(error) {
  const message = error?.response?.data?.message;
  if (!message) return "";
  return Array.isArray(message) ? message.join(", ") : String(message);
}

// Arabic message for an admin API error.
export function adminErrorMessage(error, fallback) {
  const text = backendMessage(error);
  if (text) {
    const match = ADMIN_MESSAGES.find(([pattern]) => pattern.test(text));
    if (match) return match[1];
  }
  return getErrorMessage(error, fallback);
}
