// Turns an API or network error into an Arabic message for the UI.
// Order: known backend message -> generic status message (401/403/429/5xx)
// -> backend text -> status message -> fallback.

const EXACT_MESSAGES = {
  "invalid credentials": "بيانات الدخول غير صحيحة. تحققي من البريد أو الهاتف وكلمة المرور.",
  "insufficient wallet balance": "رصيد المحفظة غير كافٍ. يرجى شحن المحفظة ثم المحاولة مجدداً.",
  "already exists": "هذا السجل موجود مسبقاً.",
  "record is in use": "لا يمكن حذف هذا السجل لأنه مستخدم في سجلات أخرى.",
  "not found": "العنصر المطلوب غير موجود.",
  "please retry": "حدث تعارض أثناء الحفظ، يرجى المحاولة مرة أخرى.",
  "internal server error": "حدث خطأ في الخادم، يرجى المحاولة لاحقاً.",
  unauthorized: "يرجى تسجيل الدخول للمتابعة.",
  "forbidden resource": "ليس لديك صلاحية للقيام بهذا الإجراء.",
  forbidden: "ليس لديك صلاحية للقيام بهذا الإجراء.",
  "too many requests": "طلبات كثيرة خلال وقت قصير، يرجى الانتظار قليلاً.",
  "throttlerexception: too many requests": "طلبات كثيرة خلال وقت قصير، يرجى الانتظار قليلاً.",
  "use the cart to book a rental": "يتم حجز الإيجار من خلال السلة.",
  "passwords do not match": "كلمتا المرور غير متطابقتين.",
  "invalid refresh token": "انتهت الجلسة، يرجى تسجيل الدخول مجدداً.",
};

// Patterns for validation and other variable messages.
const PATTERN_MESSAGES = [
  [/email.*(exist|taken|in use|registered)/i, "البريد الإلكتروني مستخدم مسبقاً."],
  [/phone.*(exist|taken|in use|registered)/i, "رقم الهاتف مستخدم مسبقاً."],
  [/(must be an email|email must be)/i, "صيغة البريد الإلكتروني غير صحيحة."],
  [/password.*(longer than|at least|minimum|8)/i, "كلمة المرور يجب أن تكون 8 خانات على الأقل."],
  [/password.*(uppercase|lowercase|digit|number|weak|match.*regular)/i, "كلمة المرور يجب أن تحتوي على حرف كبير وحرف صغير ورقم."],
  [/confirm\s*password/i, "كلمتا المرور غير متطابقتين."],
  [/current password.*(incorrect|invalid|wrong)/i, "كلمة المرور الحالية غير صحيحة."],
  [/phone.*(must be|valid|match)/i, "رقم الهاتف غير صالح."],
  [/already in (the )?cart/i, "هذه القطعة موجودة في السلة مسبقاً."],
  [/^cart is empty$/i, "السلة فارغة."],
  [/^(item|clothing item) is not available$/i, "هذه القطعة غير متاحة حالياً."],
  [/dates? overlaps?|overlapping (rental|booking)/i, "القطعة محجوزة في هذه التواريخ، اختاري تواريخ أخرى."],
  [/^checkout (has )?expired$/i, "انتهت صلاحية الطلب، يرجى المحاولة من جديد."],
  [/mock payments.*(disabled|not enabled)/i, "الدفع التجريبي غير مفعل على الخادم."],
  [/should not be empty|must not be empty|is required/i, "يرجى تعبئة جميع الحقول المطلوبة."],
  [/must be a (number|positive number|integer)|must not be less than/i, "يرجى إدخال رقم صحيح."],
  [/must be a valid ISO 8601 date|must be a Date instance/i, "يرجى إدخال تاريخ صحيح."],
  [/not found$/i, "العنصر المطلوب غير موجود."],
  [/already exists$/i, "هذا السجل موجود مسبقاً."],
  [/must be one of the following values/i, "القيمة المختارة غير صالحة."],
  [/property \S+ should not exist/i, "الطلب يحتوي على حقول غير متوقعة."],
  [/(image|file).*(required|at least)/i, "يرجى إرفاق صورة واحدة على الأقل."],
  [/(file too large|too large)/i, "حجم الملف كبير جداً (الحد 5 ميغابايت)."],
];

const STATUS_MESSAGES = {
  400: "البيانات المدخلة غير صحيحة.",
  401: "انتهت الجلسة، يرجى تسجيل الدخول مجدداً.",
  403: "ليس لديك صلاحية للقيام بهذا الإجراء.",
  404: "العنصر المطلوب غير موجود.",
  409: "تعارض مع بيانات موجودة، يرجى التحقق والمحاولة مجدداً.",
  413: "حجم الملف كبير جداً.",
  429: "طلبات كثيرة خلال وقت قصير، يرجى الانتظار قليلاً.",
  500: "حدث خطأ في الخادم، يرجى المحاولة لاحقاً.",
};

const NETWORK_MESSAGE = "تعذر الاتصال بالخادم. تحققي من اتصال الإنترنت وحاولي مجدداً.";
const DEFAULT_MESSAGE = "حدث خطأ غير متوقع، يرجى المحاولة مرة أخرى.";

const hasArabic = (text) => /[؀-ۿ]/.test(text);

function translatePart(part) {
  const text = part.trim();
  if (!text) return null;
  if (hasArabic(text)) return text;
  const exact = EXACT_MESSAGES[text.toLowerCase()];
  if (exact) return exact;
  const match = PATTERN_MESSAGES.find(([pattern]) => pattern.test(text));
  return match ? match[1] : null;
}

// Translates a backend message (string or array). Returns null if nothing matched.
export function translateMessage(message) {
  if (!message) return null;
  const parts = Array.isArray(message) ? message : String(message).split(/,\s+/);
  const translated = parts.map(translatePart);
  if (translated.some((value) => value === null)) {
    // Try the whole string once before giving up (some messages contain commas).
    return Array.isArray(message) ? null : translatePart(String(message));
  }
  return [...new Set(translated)].join(" ");
}

function statusMessage(status) {
  if (!status) return null;
  if (status >= 500) return STATUS_MESSAGES[500];
  return STATUS_MESSAGES[status] ?? null;
}

export function getErrorMessage(error, fallback = DEFAULT_MESSAGE) {
  if (!error) return fallback;
  if (typeof error === "string") return translateMessage(error) ?? error;

  const response = error.response;
  if (!response) {
    // Axios network error or timeout (no response at all).
    if (error.isAxiosError || error.code === "ERR_NETWORK" || error.code === "ECONNABORTED") {
      return NETWORK_MESSAGE;
    }
    return translateMessage(error.message) ?? fallback;
  }

  const status = response.status;
  const backendMessage = response.data?.message;
  const translated = translateMessage(backendMessage);
  if (translated) return translated;

  if (status === 401 || status === 403 || status === 429 || status >= 500) {
    return statusMessage(status);
  }

  if (backendMessage) {
    return Array.isArray(backendMessage) ? backendMessage.join("، ") : String(backendMessage);
  }

  return statusMessage(status) ?? fallback;
}

// True when the backend refused a checkout because the wallet is too low.
export function isInsufficientBalanceError(error) {
  return /insufficient wallet balance/i.test(String(error?.response?.data?.message ?? ""));
}
