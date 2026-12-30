import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LuCheck,
  LuCalendar,
  LuLeaf,
  LuRecycle,
  LuPackageCheck,
  LuBaby,
  LuCreditCard,
  LuMapPin,
  LuTruck,
  LuLayoutGrid,
  LuShoppingCart,
  LuWallet,
  LuInfo,
} from "react-icons/lu";

import StepCard from "./components/StepCard";

const formatPrice = (value) =>
  `${Number(value ?? 0).toLocaleString("en-US")} ل.س`;

const PAYMENT_LABELS = {
  cash_on_delivery: "الدفع عند الاستلام",
  wallet: "محفظة شرنقة",
  syriatel_cash: "سيريتل كاش",
  mtn_cash: "MTN كاش",
  bank_card: "بطاقة بنكية",
};

function calculateAge(birthDate) {
  if (!birthDate) return "العمر غير محدد";

  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) {
    return "العمر غير محدد";
  }

  const today = new Date();

  let months =
    (today.getFullYear() - birth.getFullYear()) * 12 +
    today.getMonth() -
    birth.getMonth();

  if (today.getDate() < birth.getDate()) {
    months--;
  }

  if (months < 0) return "العمر غير محدد";

  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;

  if (years === 0) return `${remainingMonths} أشهر`;
  if (remainingMonths === 0) return `${years} سنوات`;

  return `${years} سنوات و ${remainingMonths} أشهر`;
}

function ConfirmSub({ confirmationData }) {
  const location = useLocation();

  // Data passed from CompleteSub after POST /cart succeeds.
  const state = confirmationData ?? location.state;

  const selectedPlan = state?.selectedPlan;
  const selectedChild = state?.selectedChild;
  const address = state?.address ?? {};
  const paymentMethodId = state?.paymentMethodId;
  const cart = state?.cart;

  // Guard against opening this page directly.
  if (!selectedPlan || !selectedChild) {
    return (
      <section
        dir="rtl"
        className="flex min-h-[65vh] flex-col items-center justify-center gap-5 bg-bg2 px-4 text-center"
      >
        <LuPackageCheck className="h-14 w-14 text-primary" />

        <h1 className="font-title text-xl font-bold text-text">
          لا توجد تفاصيل اشتراك لعرضها
        </h1>

        <p className="max-w-md text-sm text-text/70">
          يرجى اختيار باقة وإضافتها إلى السلة أولاً.
        </p>

        <Link
          to="/"
          className="rounded-full bg-primary px-6 py-3 text-sm font-bold text-white"
        >
          العودة للرئيسية
        </Link>
      </section>
    );
  }

  // Find the matching subscription item if the API returned
  // a full cart. Otherwise use the selected plan details.
  const cartItems = Array.isArray(cart?.items)
    ? cart.items
    : Array.isArray(cart?.data?.items)
      ? cart.data.items
      : [];

  const cartItem = cartItems.find(
    (item) =>
      item.type === "SUBSCRIPTION" &&
      Number(item.planId) === Number(selectedPlan.id) &&
      Number(item.childId) === Number(selectedChild.id),
  );

  const planName = cartItem?.plan?.name || selectedPlan.name || "باقة اشتراك";

  const itemsCount = cartItem?.plan?.itemsCount ?? selectedPlan.itemsCount ?? 0;

  const monthlyPrice = Number(
    cartItem?.unitPrice ??
      cartItem?.plan?.monthlyPrice ??
      selectedPlan.monthlyPrice ??
      0,
  );

  const childName =
    cartItem?.child?.name || selectedChild.name || "الطفل المستفيد";

  const childAge =
    selectedChild.ageLabel ||
    calculateAge(cartItem?.child?.birthDate ?? selectedChild.birthDate);

  const childHeight = selectedChild.height ?? cartItem?.child?.height;

  const childSize =
    childHeight != null ? `الطول ${childHeight} سم` : "الطول غير محدد";

  const paymentLabel = PAYMENT_LABELS[paymentMethodId] || "غير محددة";

  const deliveryLocation = [
    address.governorate,
    address.district,
    address.streetDetails,
  ]
    .filter(Boolean)
    .join(" - ");

  // This is a demo timeline, not actual backend tracking.
  const timelineSteps = [
    {
      stepNumber: 1,
      title: "اختيار الباقة والطفل",
      description: `تم اختيار ${planName} للطفل ${childName}.`,
      statusBadge: "مكتمل",
      completed: true,
    },
    {
      stepNumber: 2,
      title: "إضافة الاشتراك إلى السلة",
      description: "تم إرسال بيانات الباقة والطفل إلى سلة التسوق.",
      statusBadge: "مكتمل",
      completed: true,
    },
    {
      stepNumber: 3,
      title: "مراجعة الطلب",
      description: "تحتاج عملية إتمام الطلب إلى خدمة Checkout.",
      timingLabel: "لم يكتمل بعد",
      completed: false,
    },
    {
      stepNumber: 4,
      title: "تجهيز الصندوق والتوصيل",
      description: "تبدأ هذه المرحلة بعد تأكيد الطلب من النظام.",
      timingLabel: "لم يبدأ بعد",
      completed: false,
    },
  ];

  return (
    <section
      dir="ltr"
      aria-label="تأكيد إضافة الاشتراك"
      className="bg-bg2 py-8 text-right sm:py-10"
    >
      <div className="mx-auto max-w-[1216px] space-y-6 px-4 sm:px-6 lg:px-8">
        {/* Top Hero Confirmation Card */}
        <div className="rounded-[26px] border border-border/70 bg-card px-5 py-8 text-center shadow-2xs sm:px-8">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EDE2D0] text-primary">
            <LuCheck className="h-6 w-6" aria-hidden="true" />
          </div>

          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-[#eef8f2] px-3.5 py-1 text-[11px] font-extrabold text-[#1E8349]">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>تمت الإضافة بنجاح</span>
          </span>

          <h1 className="font-title mb-2 text-2xl font-bold text-text sm:text-3xl">
            تمت إضافة اشتراكك إلى السلة!
          </h1>

          <p className="mx-auto mb-5 max-w-2xl text-xs leading-relaxed font-medium text-text sm:text-sm">
            تم اختيار باقة{" "}
            <strong className="font-extrabold text-primary">{planName}</strong>{" "}
            لطفلك{" "}
            <strong className="font-extrabold text-primary">{childName}</strong>
            ، وحفظ بيانات الاشتراك في سلة التسوق.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold">
            {cartItem?.id != null && (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#cce5d6] bg-[#EDE2D0] px-3.5 py-2 text-[#1E8349]">
                <LuShoppingCart className="h-3.5 w-3.5" />
                <span>رقم عنصر السلة: {cartItem.id}</span>
              </span>
            )}

            <span className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-[#f8faf9] px-3.5 py-2 text-text/80">
              <LuCalendar className="h-3.5 w-3.5 text-primary" />
              <span>دورة الفوترة: شهرية</span>
            </span>
          </div>

          <div className="mx-auto mt-5 max-w-xl rounded-xl bg-[#f4f8f6] p-3 text-xs leading-6 text-text/70">
            <LuInfo className="ml-1 inline h-4 w-4 text-primary" />
            هذا عرض تجريبي. لم يتم تحصيل دفعة أو تفعيل اشتراك مدفوع.
          </div>
        </div>

        {/* Middle Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Eco Impact Card */}
          <div className="flex flex-col justify-between rounded-[26px] border border-[#cde5d7] bg-gradient-to-bl from-[#1E8349]/35 via-[#dff2e7]/39 to-[#1E8349]/40 p-6 shadow-2xs lg:col-span-5">
            <div>
              <div className="mb-4 flex items-center justify-between gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-[#1E8349] bg-white/80">
                  <LuLeaf className="h-6 w-6 text-[#1E8349]" />
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-[11px] font-extrabold text-[#1E8349]">
                  <LuLeaf className="h-3.5 w-3.5" />
                  <span>اختيار يدعم الاستدامة</span>
                </span>
              </div>

              <h2 className="font-title mb-2 text-lg font-bold text-text">
                مساهمتكم تصنع فرقاً
              </h2>

              <p className="mb-6 text-xs leading-relaxed font-medium text-text/80">
                اختيار الملابس الدائرية يساعد على تشجيع إعادة استخدام الملابس
                وتقليل الهدر. سيتم عرض الأثر البيئي المحسوب عند توفر بيانات
                موثوقة من النظام.
              </p>
            </div>

            <div className="rounded-2xl bg-white/90 p-4 text-center shadow-2xs">
              <LuRecycle className="mx-auto mb-2 h-6 w-6 text-[#1E8349]" />

              <p className="font-title text-2xl font-extrabold text-text">
                {itemsCount}
              </p>

              <p className="mt-1 text-xs font-semibold text-primary">
                قطعة ملابس ضمن الباقة المختارة
              </p>
            </div>
          </div>

          {/* Subscription & Child Summary Card */}
          <div className="rounded-[26px] border border-border/70 bg-bg2 p-6 shadow-2xs lg:col-span-7">
            <div className="mb-5 flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#EDE2D0] px-3 py-1 text-[11px] font-extrabold text-primary">
                في السلة
              </span>

              <div className="flex items-center gap-3">
                <div>
                  <h2 className="font-title text-base font-bold text-text sm:text-lg">
                    ملخص الاشتراك والطفل
                  </h2>

                  <p className="text-xs font-medium text-text">
                    تفاصيل الباقة ومعلومات التوصيل المختارة
                  </p>
                </div>

                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef8f2] text-[#1E8349]">
                  <LuPackageCheck className="h-4 w-4" />
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="grid grid-cols-1 gap-3 sm:col-span-7 sm:grid-cols-2">
                {/* Plan */}
                <div className="rounded-2xl bg-card p-3.5">
                  <div className="mb-1 flex items-center justify-end gap-1.5 text-[11px] font-bold text-[#1E8349]">
                    <span>الباقة المختارة</span>
                    <LuPackageCheck className="h-3.5 w-3.5" />
                  </div>

                  <p className="text-xs font-extrabold text-text">{planName}</p>

                  <p className="mt-0.5 text-[11px] font-medium text-text">
                    {itemsCount} قطع ملابس
                  </p>
                </div>

                {/* Child */}
                <div className="rounded-2xl bg-card p-3.5">
                  <div className="mb-1 flex items-center justify-end gap-1.5 text-[11px] font-bold text-[#c27a2c]">
                    <span>الطفل المستفيد</span>
                    <LuBaby className="h-3.5 w-3.5" />
                  </div>

                  <p className="text-xs font-extrabold text-text">
                    {childName}
                  </p>

                  <p className="mt-0.5 text-[11px] font-medium text-text">
                    {childAge} • {childSize}
                  </p>
                </div>

                {/* Billing */}
                <div className="rounded-2xl bg-card p-3.5">
                  <div className="mb-1 flex items-center justify-end gap-1.5 text-[11px] font-bold text-[#c27a2c]">
                    <span>دورة الفوترة</span>
                    <LuCreditCard className="h-3.5 w-3.5" />
                  </div>

                  <p className="text-xs font-extrabold text-text">
                    شهرية ({formatPrice(monthlyPrice)})
                  </p>

                  <p className="mt-0.5 text-[11px] font-medium text-text">
                    {paymentLabel} (تجريبي)
                  </p>
                </div>

                {/* Address */}
                <div className="rounded-2xl bg-card p-3.5">
                  <div className="mb-1 flex items-center justify-end gap-1.5 text-[11px] font-bold text-primary">
                    <span>عنوان التوصيل</span>
                    <LuMapPin className="h-3.5 w-3.5" />
                  </div>

                  <p className="text-xs font-extrabold text-text">
                    {deliveryLocation || "لم يحدد"}
                  </p>

                  <p className="mt-0.5 text-[11px] font-medium text-text">
                    {address.phone || "رقم الهاتف غير محدد"}
                  </p>
                </div>
              </div>

              {/* Plan Visual */}
              <div className="flex min-h-[190px] flex-col items-center justify-center gap-3 rounded-2xl bg-[#e6f4ec] p-5 text-center sm:col-span-5">
                <LuPackageCheck className="h-14 w-14 text-[#1E8349]" />

                <p className="font-title text-sm font-extrabold text-text">
                  {planName}
                </p>

                <span className="rounded-full bg-white/95 px-3 py-1 text-[10px] font-extrabold text-text">
                  {itemsCount} قطع ملابس
                </span>
              </div>
            </div>

            {/* Payment Summary */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-card p-4">
              <div className="flex items-center gap-2">
                <LuWallet className="h-5 w-5 text-primary" />

                <div>
                  <p className="text-xs font-bold text-text">
                    طريقة الدفع المختارة
                  </p>
                  <p className="mt-1 text-xs text-text/70">{paymentLabel}</p>
                </div>
              </div>

              <div className="text-left">
                <p className="text-[11px] text-text/60">السعر الشهري</p>

                <p className="font-title text-lg font-extrabold text-primary">
                  {formatPrice(monthlyPrice)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="rounded-[26px] border border-border/70 bg-bg2 p-6 shadow-2xs">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDE2D0] px-3.5 py-1 text-[11px] font-extrabold text-primary">
              <LuCalendar className="h-3.5 w-3.5" />
            </span>

            <div className="flex items-center gap-3">
              <div>
                <h2 className="font-title text-base font-bold text-text sm:text-lg">
                  مراحل تجهيز الاشتراك
                </h2>

                <p className="text-xs font-medium text-black">
                  الخطوات المكتملة والخطوات التي تنتظر تأكيد الطلب
                </p>
              </div>

              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-card text-[#c25934]">
                <LuTruck className="h-4 w-4" />
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {timelineSteps.map((stepItem) => (
              <StepCard key={stepItem.stepNumber} {...stepItem} />
            ))}
          </div>
        </div>

        {/* Bottom Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="text-xs font-medium text-text/60">
            تم حفظ اختيار الباقة والطفل في السلة.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/cart"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-primary px-6 text-xs font-extrabold text-primary transition-colors hover:bg-[#e6f4ec]"
            >
              <LuShoppingCart className="h-4 w-4" />
              <span>عرض السلة</span>
            </Link>

            <Link
              to="/"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-[#186b3b]"
            >
              <LuLayoutGrid className="h-4 w-4" />
              <span>الانتقال إلى الشاشة الرئيسية</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ConfirmSub;
