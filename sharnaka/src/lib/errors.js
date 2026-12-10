// Turns an API or network error into an Arabic message for the UI.
// Order: known backend message (whole text) -> known message parts ->
// generic status message -> fallback. Raw English backend text is never shown.

// Backend messages matched against the whole message text, in order.
// Specific messages come first; broad patterns come last.
const KNOWN_MESSAGES = [
  // ---- Subscriptions: one open subscription per child ----
  [/this subscription is already in your cart for this child/i, "هذه الباقة موجودة في سلتك لهذا الطفل مسبقاً."],
  [/your cart already has another plan for this child/i, "في سلتك باقة أخرى لهذا الطفل. احذفيها من السلة أولاً ثم اختاري الباقة الجديدة."],
  [/this child already has an active subscription/i, "لدى هذا الطفل اشتراك فعّال بالفعل، لا يمكن إضافة اشتراك ثانٍ له."],
  [/this child already has a subscription in your pending checkout/i, "لدى هذا الطفل اشتراك في طلب سابق بانتظار الدفع. أكملي دفعه أو ألغيه أولاً."],
  [/(cart|checkout) has more than one subscription for the same child/i, "لا يمكن أن يحتوي الطلب على أكثر من اشتراك للطفل نفسه."],
  [/subscription plan is already in your cart/i, "هذه الباقة موجودة في سلتك لهذا الطفل مسبقاً."],
  [/plan id and child id are required/i, "اختاري الباقة والطفل أولاً."],
  [/subscription plan not found or inactive/i, "هذه الباقة غير متاحة حالياً."],
  [/child not found or does not belong to you/i, "الطفل غير موجود في حسابك."],
  [/subscription has expired\. no more boxes/i, "انتهى الاشتراك، لا يمكن إنشاء بوكسات جديدة."],
  [/subscription has expired/i, "انتهى الاشتراك."],
  [/expired subscriptions cannot be cancelled/i, "لا يمكن إلغاء اشتراك منتهٍ."],
  [/subscription is already cancelled/i, "الاشتراك ملغى مسبقاً."],
  [/subscription is not active/i, "الاشتراك غير فعّال."],
  [/only active subscriptions can be paused/i, "يمكن إيقاف الاشتراكات الفعّالة فقط."],
  [/only paused subscriptions can be resumed/i, "يمكن استئناف الاشتراكات الموقوفة فقط."],
  [/only active subscriptions can be paid/i, "يمكن دفع أقساط الاشتراكات الفعّالة فقط."],
  [/subscription status has changed/i, "تغيرت حالة الاشتراك، يرجى تحديث الصفحة والمحاولة مجدداً."],
  [/subscription could not be activated/i, "تعذر تفعيل الاشتراك، يرجى المحاولة مجدداً."],
  [/subscription pause date is missing/i, "تاريخ إيقاف الاشتراك غير معروف."],
  [/(invalid subscription duration|subscription duration must be)/i, "مدة الاشتراك يجب أن تكون 6 أو 12 أو 24 شهراً."],
  [/invalid subscription payment cycle/i, "دورة الدفع غير صحيحة."],
  [/previous subscription payments must be paid first/i, "يجب دفع الأقساط السابقة أولاً."],
  [/this monthly payment has already been paid/i, "تم دفع هذا القسط مسبقاً."],
  [/this monthly payment is not due yet/i, "لم يحن موعد هذا القسط بعد."],
  [/monthly payment record not found/i, "لا توجد دفعة شهرية لهذه الدورة."],
  [/monthly payment not found|pending payment not found/i, "الدفعة غير موجودة."],
  [/monthly subscription payment must be completed/i, "يجب دفع القسط الشهري قبل إنشاء هذا البوكس."],

  // ---- Cart ----
  [/(this )?(clothing )?item (is )?already (in|exists in) your cart/i, "هذه القطعة موجودة في السلة مسبقاً."],
  [/reserved by (another|a pending) checkout|this clothing item is already reserved/i, "هذه القطعة محجوزة مؤقتاً في طلب آخر. حاولي لاحقاً."],
  [/is not for sale/i, "هذه القطعة غير متاحة للشراء."],
  [/not available for rent/i, "هذه القطعة غير متاحة للإيجار."],
  [/booked for rental and cannot be bought/i, "هذه القطعة محجوزة للإيجار ولا يمكن شراؤها حالياً."],
  [/already (booked|reserved) during these dates/i, "القطعة محجوزة في هذه التواريخ، اختاري تواريخ أخرى."],
  [/start date cannot be in the past/i, "لا يمكن أن يبدأ الإيجار في تاريخ مضى."],
  [/end date must be after/i, "تاريخ الإرجاع يجب أن يكون بعد تاريخ الاستلام أو في نفس اليوم."],
  [/rental period cannot exceed \d+ days|cannot exceed \d+ days/i, "مدة الإيجار لا يمكن أن تتجاوز 14 يوماً."],
  [/start date and end date are required|rental dates are required/i, "يرجى اختيار تاريخ الاستلام وتاريخ الإرجاع."],
  [/invalid rental dates/i, "تواريخ الإيجار غير صحيحة."],
  [/invalid cart item (type|quantity)/i, "عنصر السلة غير صالح."],
  [/cart item not found|cart not found/i, "العنصر غير موجود في السلة، يرجى تحديث الصفحة."],
  [/your cart is empty|^cart is empty$/i, "السلة فارغة."],
  [/use the cart to book a rental/i, "يتم حجز الإيجار من خلال السلة."],

  // ---- Checkout ----
  [/you already have a pending checkout/i, "لديك طلب سابق بانتظار الدفع. أكملي دفعه أو ألغيه أولاً."],
  [/checkout has expired/i, "انتهت صلاحية الطلب. أضيفي القطع إلى السلة من جديد."],
  [/checkout is not pending/i, "هذا الطلب لم يعد بانتظار الدفع."],
  [/checkout has already been processed|payment has already been processed/i, "تمت معالجة هذا الطلب مسبقاً."],
  [/checkout conflict/i, "حدث تعارض أثناء معالجة الطلب، حاولي مرة أخرى."],
  [/checkout not found/i, "الطلب غير موجود."],
  [/checkout total must be greater than zero/i, "إجمالي الطلب يجب أن يكون أكبر من صفر."],
  [/a checkout or inventory reservation already exists/i, "يوجد طلب أو حجز مفتوح لهذه القطع. حاولي لاحقاً."],
  [/delivery area, recipient name, phone and detailed address are required/i, "يرجى تعبئة معلومات التوصيل كاملة."],
  [/delivery area not found/i, "منطقة التوصيل غير متاحة، اختاري منطقة أخرى."],
  [/this delivery area already exists/i, "هذه المنطقة موجودة مسبقاً في هذه المحافظة."],
  [/only parents can (checkout|confirm checkout)/i, "إتمام الطلبات متاح لحسابات الأهل فقط."],
  [/reservations? (are|is) no longer valid|reservation has expired|reservations could not be consumed/i, "انتهت مدة حجز القطع في هذا الطلب. أضيفيها إلى السلة من جديد."],
  [/(a )?(clothing|rental) item is no longer available/i, "إحدى القطع في الطلب لم تعد متاحة."],
  [/some purchases could not be confirmed|some rentals are no longer pending/i, "تعذر تأكيد بعض عناصر الطلب، يرجى المحاولة مجدداً."],
  [/idempotency key already used/i, "تم إرسال هذا الطلب مسبقاً."],
  [/payment cannot be confirmed/i, "لا يمكن تأكيد الدفع لهذا الطلب."],
  [/payment not found/i, "الدفعة غير موجودة."],

  // ---- Boxes, pickups and exchanges ----
  [/only delivered boxes can be returned/i, "يمكن استلام البوكسات المسلّمة فقط."],
  [/only delivered boxes can be picked up/i, "يمكن طلب الاستلام للبوكسات المسلّمة فقط."],
  [/only delivered boxes can be exchanged/i, "يمكن طلب الاستبدال للبوكسات المسلّمة فقط."],
  [/only preparing boxes can be shipped/i, "يمكن شحن البوكسات قيد التجهيز فقط."],
  [/only shipped boxes can be (confirmed|marked as delivered)/i, "يمكن تأكيد تسليم البوكسات المشحونة فقط."],
  [/box items can only be updated before shipping/i, "يمكن تعديل قطع البوكس قبل الشحن فقط."],
  [/a pickup request already exists/i, "يوجد طلب استلام مفتوح لهذا البوكس مسبقاً."],
  [/pickup date must be in the future/i, "موعد الاستلام يجب أن يكون في المستقبل."],
  [/only pending requests for delivered boxes can be scheduled/i, "يمكن جدولة طلبات الاستلام المعلّقة للبوكسات المسلّمة فقط."],
  [/only pending or scheduled requests can be cancelled/i, "يمكن إلغاء طلبات الاستلام المعلّقة أو المجدولة فقط."],
  [/pickup request not found/i, "طلب الاستلام غير موجود."],
  [/box status changed/i, "تغيرت حالة البوكس، يرجى تحديث الصفحة والمحاولة مجدداً."],
  [/box not found/i, "البوكس غير موجود."],
  [/all monthly subscription boxes have already been created/i, "تم إنشاء جميع بوكسات هذا الاشتراك."],
  [/previous box must be returned/i, "يجب إرجاع البوكس السابق قبل إنشاء بوكس جديد."],
  [/exceeds the subscription plan limit/i, "عدد القطع أكبر من الحد المسموح في الباقة."],
  [/duplicate clothing item/i, "لا يمكن اختيار القطعة نفسها مرتين."],
  [/not in the box or their status has changed/i, "بعض القطع لم تعد في البوكس أو تغيرت حالتها."],
  [/could not release some removed clothing items/i, "تعذر تحرير بعض القطع المحذوفة من البوكس."],
  [/(some )?(new )?clothing items (do not exist or )?are (no longer )?(not )?available|no longer available/i, "بعض القطع المختارة لم تعد متاحة."],
  [/there is already a pending exchange request/i, "يوجد طلب استبدال معلّق لهذا البوكس مسبقاً."],
  [/only pending exchange requests can be cancelled/i, "يمكن إلغاء طلبات الاستبدال المعلّقة فقط."],
  [/the new box must be another box of the same subscription/i, "البوكس البديل يجب أن يكون من الاشتراك نفسه."],
  [/exchange request not found/i, "طلب الاستبدال غير موجود."],
  [/exchange cannot be changed/i, "لا يمكن تغيير طلب الاستبدال بحالته الحالية."],
  [/exchange status changed/i, "تغيرت حالة طلب الاستبدال، يرجى تحديث الصفحة والمحاولة مجدداً."],

  // ---- Rentals (admin) ----
  [/rentals can only be created for customers/i, "يمكن إنشاء الإيجار للعميلات فقط."],
  [/customer not found/i, "العميلة غير موجودة."],
  [/only booked \(pending\) rentals can be cancelled/i, "يمكن إلغاء الحجوزات بحالة «محجوز» فقط."],
  [/only booked \(pending\) rentals can be activated/i, "يمكن تفعيل الحجوزات بحالة «محجوز» فقط."],
  [/belongs to an unpaid checkout/i, "هذا الإيجار مرتبط بطلب دفع لم يكتمل بعد."],
  [/this rental has not been paid yet/i, "لم يُدفع هذا الإيجار بعد."],
  [/rental is not active/i, "الإيجار غير فعّال."],
  [/rental (status )?(has )?changed/i, "تغيرت حالة الإيجار، يرجى تحديث الصفحة والمحاولة مجدداً."],
  [/rental not found/i, "الإيجار غير موجود."],
  [/the clothing item is not available to hand over/i, "هذه القطعة غير جاهزة للتسليم حالياً."],

  // ---- Purchases ----
  [/purchase status changed/i, "تغيرت حالة الطلب، يرجى تحديث الصفحة والمحاولة مجدداً."],
  [/purchase cannot be changed|cannot be changed to/i, "لا يمكن نقل الطلب إلى هذه الحالة."],
  [/purchase not found/i, "الطلب غير موجود."],

  // ---- Clothing items, images, cleaning ----
  [/only jpeg, png and webp images are allowed/i, "الصيغ المسموحة JPG وPNG وWEBP فقط."],
  [/please upload at least one image|at least one clothing image is required/i, "يرجى إرفاق صورة واحدة على الأقل."],
  [/image not found/i, "الصورة غير موجودة، ربما حُذفت مسبقاً."],
  [/clothing item id is (missing|required)/i, "رقم القطعة مطلوب."],
  [/clothing item is not in cleaning status/i, "القطعة ليست في مرحلة التنظيف."],
  [/item could not be moved to cleaning/i, "تعذر نقل القطعة إلى التنظيف."],
  [/cleaning record has already been completed/i, "تم إنهاء التنظيف مسبقاً."],
  [/cleaning record is not in progress/i, "سجل التنظيف ليس قيد التنفيذ."],
  [/cleaning record not found/i, "سجل التنظيف غير موجود."],
  [/(this )?(clothing )?item is not available|clothing item is not available/i, "هذه القطعة غير متاحة حالياً."],
  [/clothing item not found/i, "القطعة غير موجودة."],

  // ---- Trade-ins ----
  [/trade-in request is missing size or condition|trade-in size and condition are required/i, "طلب البيع ينقصه المقاس أو الحالة. أكملي بياناته قبل الموافقة."],
  [/trade-in request has already been processed|trade-?in.*(already|not pending|cannot)/i, "تمت مراجعة طلب البيع مسبقاً."],
  [/only parents can create trade-in requests|only parents can view their own trade-in/i, "طلبات البيع متاحة لحسابات الأهل فقط."],
  [/you cannot access this trade-in request/i, "ليس لديك صلاحية لعرض طلب البيع هذا."],
  [/trade-in request not found/i, "طلب البيع غير موجود."],

  // ---- Plans, people, auth ----
  [/plan name already exists/i, "يوجد باقة بالاسم نفسه مسبقاً."],
  [/plan not found/i, "الباقة غير موجودة."],
  [/email or phone is already in use/i, "البريد الإلكتروني أو رقم الهاتف مستخدم مسبقاً."],
  [/child not found/i, "الطفل غير موجود."],
  [/user not found/i, "المستخدم غير موجود."],
  [/password must contain/i, "كلمة المرور يجب أن تحتوي على حرف كبير وحرف صغير ورقم."],
  [/no auth token|jwt (expired|malformed|must be provided)|invalid token payload/i, "يرجى تسجيل الدخول للمتابعة."],
  [/session is invalid or expired|refresh token is invalid or has already been used/i, "انتهت الجلسة، يرجى تسجيل الدخول مجدداً."],
  [/month must be in the format/i, "صيغة الشهر غير صحيحة."],

  // ---- Broad patterns: keep last ----
  [/please try again|please retry/i, "حدث تعارض أثناء الحفظ، يرجى المحاولة مرة أخرى."],
];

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
  "passwords do not match": "كلمتا المرور غير متطابقتين.",
  "invalid refresh token": "انتهت الجلسة، يرجى تسجيل الدخول مجدداً.",
  "mock payments are disabled": "الدفع التجريبي غير مفعل على الخادم.",
};

// Patterns for validation and other variable messages. Used per message part
// (validation errors arrive as a list).
const PATTERN_MESSAGES = [
  [/email.*(exist|taken|in use|registered)/i, "البريد الإلكتروني مستخدم مسبقاً."],
  [/phone.*(exist|taken|in use|registered)/i, "رقم الهاتف مستخدم مسبقاً."],
  [/(must be an email|email must be)/i, "صيغة البريد الإلكتروني غير صحيحة."],
  [/password.*(longer than|at least|minimum|8)/i, "كلمة المرور يجب أن تكون 8 خانات على الأقل."],
  [/password.*(uppercase|lowercase|digit|number|weak|match.*regular)/i, "كلمة المرور يجب أن تحتوي على حرف كبير وحرف صغير ورقم."],
  [/confirm\s*password/i, "كلمتا المرور غير متطابقتين."],
  [/current password.*(incorrect|invalid|wrong)/i, "كلمة المرور الحالية غير صحيحة."],
  [/phone.*(must be|valid|match)/i, "رقم الهاتف غير صالح."],
  [/dates? overlaps?|overlapping (rental|booking)/i, "القطعة محجوزة في هذه التواريخ، اختاري تواريخ أخرى."],
  [/mock payments.*(disabled|not enabled)/i, "الدفع التجريبي غير مفعل على الخادم."],
  [/should not be empty|must not be empty|is required/i, "يرجى تعبئة جميع الحقول المطلوبة."],
  [/must be a (number|positive number|integer)|must not be less than|must be a positive|must not be greater than/i, "يرجى إدخال رقم صحيح."],
  [/must be a valid ISO 8601 date|must be a Date instance|must be a valid date/i, "يرجى إدخال تاريخ صحيح."],
  [/not found$/i, "العنصر المطلوب غير موجود."],
  [/already exists$/i, "هذا السجل موجود مسبقاً."],
  [/must be one of the following values/i, "القيمة المختارة غير صالحة."],
  [/property \S+ should not exist/i, "الطلب يحتوي على حقول غير متوقعة."],
  [/must be (shorter|longer) than|must be a string/i, "إحدى القيم المدخلة غير صالحة."],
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

function knownMessage(text) {
  const match = KNOWN_MESSAGES.find(([pattern]) => pattern.test(text));
  return match ? match[1] : null;
}

function translatePart(part) {
  const text = part.trim();
  if (!text) return null;
  if (hasArabic(text)) return text;
  const exact = EXACT_MESSAGES[text.toLowerCase()];
  if (exact) return exact;
  const known = knownMessage(text);
  if (known) return known;
  const match = PATTERN_MESSAGES.find(([pattern]) => pattern.test(text));
  return match ? match[1] : null;
}

// Translates a backend message (string or array). Returns null if nothing matched.
export function translateMessage(message) {
  if (!message) return null;
  const whole = Array.isArray(message) ? message.join(", ") : String(message);
  if (hasArabic(whole)) return whole;
  // Whole-text match first: some messages contain commas.
  const known = EXACT_MESSAGES[whole.trim().toLowerCase()] ?? knownMessage(whole);
  if (known) return known;
  const parts = Array.isArray(message) ? message : whole.split(/,\s+/);
  const translated = parts.map(translatePart);
  if (translated.some((value) => value === null)) {
    return Array.isArray(message) ? null : translatePart(whole);
  }
  return [...new Set(translated)].join(" ");
}

// Raw backend message as one string ("" when there is none).
export function backendMessage(error) {
  const message = error?.response?.data?.message;
  if (!message) return "";
  return Array.isArray(message) ? message.join(", ") : String(message);
}

function statusMessage(status) {
  if (!status) return null;
  if (status >= 500) return STATUS_MESSAGES[500];
  return STATUS_MESSAGES[status] ?? null;
}

export function getErrorMessage(error, fallback = DEFAULT_MESSAGE) {
  if (!error) return fallback;
  if (typeof error === "string") {
    return translateMessage(error) ?? (hasArabic(error) ? error : fallback);
  }

  const response = error.response;
  if (!response) {
    // Axios network error or timeout (no response at all).
    if (error.isAxiosError || error.code === "ERR_NETWORK" || error.code === "ECONNABORTED") {
      return NETWORK_MESSAGE;
    }
    return translateMessage(error.message) ?? fallback;
  }

  const translated = translateMessage(response.data?.message);
  if (translated) return translated;

  // Unknown English text from the backend is not shown; use the status text.
  return statusMessage(response.status) ?? fallback;
}

// True when the backend refused a checkout because the wallet is too low.
export function isInsufficientBalanceError(error) {
  return /insufficient wallet balance/i.test(backendMessage(error));
}

// True when the backend says the user already has a pending checkout.
export function isPendingCheckoutError(error) {
  return /you already have a pending checkout/i.test(backendMessage(error));
}
