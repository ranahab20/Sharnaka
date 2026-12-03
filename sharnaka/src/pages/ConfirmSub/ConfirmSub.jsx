import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LuCheck,
  LuHash,
  LuCalendar,
  LuLeaf,
  LuDroplets,
  LuWind,
  LuRecycle,
  LuPackageCheck,
  LuBaby,
  LuCreditCard,
  LuMapPin,
  LuTruck,
  LuLayoutGrid,
  LuEye,
  LuFileDown,
  LuMessageCircle,
} from "react-icons/lu";
import Button from "../../components/Button";
import StepCard from "./components/StepCard";

const DEFAULT_CONFIRMATION_DATA = {
  subscriptionNumber: "MK-SUB-4092",
  activationDate: "15 أيار 2025",
  familyName: "سارة المحمود",
  childName: "زين",
  childAge: "سنتان و3 أشهر",
  childSize: "مقاس 92-98 سم",
  planTitle: "باقة المستكشف الصغير",
  planFeatures: "12 قطعة موسمية منسقة",
  planImage: "https://placehold.co/260x220/efe9df/5c5246?text=Subscription+Box",
  billingSummary: "شهرية (165,750 ل.س)",
  paymentLabel: "الدفع عند الاستلام",
  deliveryLocation: "دمشق - المزرعة",
  deliveryMode: "التوصيل لباب المنزل",
  estimatedDelivery: "التسليم المتوقع: خلال 2-3 أيام عمل",
  ecoImpact: {
    percentage: "75%",
    description:
      "باختياركم للاقتصاد الدائري مع 'ما كبرت'، تساهم عائلتكم مباشرة في حماية مواردنا الطبيعية وتقليل هدر المنسوجات.",
    waterSaved: "2,700",
    co2Saved: "4.2 كغ",
    itemsCirculated: "12",
  },
  timelineSteps: [
    {
      stepNumber: 1,
      title: "تأكيد الطلب واختيار المقاسات",
      description: "تم تثبيت مقاس زين (92-98 سم) وتأكيد تفضيلات الموسم.",
      statusBadge: "تم الآن",
      completed: true,
    },
    {
      stepNumber: 2,
      title: "تنسيق القطع والفحص المخبري",
      description: "فحص الجودة والتعقيم بالبخار الطبي الآمن لبشرة الأطفال.",
      statusBadge: "خلال 24 ساعة",
      completed: false,
    },
    {
      stepNumber: 3,
      title: "التغليف في الحقيبة القطنية",
      description:
        "تغليف أنيق في حقيبة قطنية قابلة لإعادة الاستخدام وصديقة للبيئة.",
      timingLabel: "خلال 48 ساعة",
      completed: false,
    },
    {
      stepNumber: 4,
      title: "التسليم عبر المندوب",
      description:
        "يصل المندوب لباب المنزل في دمشق - المزرعة مع الدفع عند الاستلام.",
      timingLabel: "2-3 أيام عمل",
      completed: false,
    },
  ],
};

function ConfirmSub({ confirmationData }) {
  const location = useLocation();
  const data = {
    ...DEFAULT_CONFIRMATION_DATA,
    ...(location.state?.confirmationData || {}),
    ...(confirmationData || {}),
  };

  return (
    <section
      dir="ltr"
      aria-label="تأكيد تفعيل الاشتراك"
      className="bg-[#f4f8f6] py-8 text-right sm:py-10"
    >
      <div className="mx-auto max-w-[1216px] space-y-6 px-4 sm:px-6 lg:px-8">
        {/* Top Hero Confirmation Card */}
        <div className="rounded-[26px] border border-border/70 bg-white px-5 py-8 text-center shadow-2xs sm:px-8">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#e3f3ea] text-[#1E8349]">
            <LuCheck className="h-6 w-6" aria-hidden="true" />
          </div>

          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-[#eef8f2] px-3.5 py-1 text-[11px] font-extrabold text-[#1E8349]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1E8349]" />
            <span>تم تأكيد الحجز بنجاح</span>
          </span>

          <h1 className="font-title mb-2 text-2xl font-bold text-text sm:text-3xl">
            مبارك! تم تفعيل اشتراكك بنجاح
          </h1>

          <p className="mx-auto mb-5 max-w-2xl text-xs leading-relaxed font-medium text-muted sm:text-sm">
            أهلاً بعائلة{" "}
            <strong className="font-extrabold text-text">
              {data.familyName}
            </strong>{" "}
            في رحلة أناقة مستدامة لطفلك{" "}
            <strong className="font-extrabold text-[#1E8349]">
              {data.childName}
            </strong>
            . بدأ فريقنا الآن بتجهيز صندوقك الأول بعناية.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#cce5d6] bg-[#f3faf6] px-3.5 py-2 text-[#1E8349]">
              <span>رقم الاشتراك: {data.subscriptionNumber}</span>
              <LuHash className="h-3.5 w-3.5" aria-hidden="true" />
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-[#f8faf9] px-3.5 py-2 text-text/80">
              <span>تاريخ التفعيل: {data.activationDate}</span>
              <LuCalendar
                className="h-3.5 w-3.5 text-[#1E8349]"
                aria-hidden="true"
              />
            </span>
          </div>
        </div>

        {/* Middle Row: Eco Impact (Left in RTL, 5 cols) + Subscription & Child Summary (Right in RTL, 7 cols) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Eco Impact Card */}
          <div className="flex flex-col justify-between rounded-[26px] border border-[#cde5d7] bg-gradient-to-bl from-[#1E8349]/35 via-[#dff2e7]/39 to-[#1E8349]/40 p-6 shadow-2xs lg:col-span-5">
            {" "}
            <div>
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-4 border-[#1E8349] bg-white/80 text-xs font-extrabold text-[#1E8349]">
                  {data.ecoImpact.percentage}
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-[11px] font-extrabold text-[#1E8349]">
                  <LuLeaf className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>شهادة الأثر البيئي الأولي</span>
                </span>
              </div>

              <h2 className="font-title mb-2 text-lg font-bold text-text">
                مساهمتكم تصنع فرقاً
              </h2>
              <p className="mb-6 text-xs leading-relaxed font-medium text-text/80">
                {data.ecoImpact.description}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-2xl bg-white/90 p-3 shadow-2xs">
                <LuDroplets
                  className="mx-auto mb-1 h-4 w-4 text-[#1E8349]"
                  aria-hidden="true"
                />
                <p className="font-title text-sm font-extrabold text-text">
                  {data.ecoImpact.waterSaved}
                </p>
                <p className="text-[10px] font-semibold text-muted">
                  لتر ماء موفّر
                </p>
              </div>

              <div className="rounded-2xl bg-white/90 p-3 shadow-2xs">
                <LuWind
                  className="mx-auto mb-1 h-4 w-4 text-[#c27a2c]"
                  aria-hidden="true"
                />
                <p className="font-title text-sm font-extrabold text-text">
                  {data.ecoImpact.co2Saved}
                </p>
                <p className="text-[10px] font-semibold text-muted">
                  انبعاثات أقل
                </p>
              </div>

              <div className="rounded-2xl bg-white/90 p-3 shadow-2xs">
                <LuRecycle
                  className="mx-auto mb-1 h-4 w-4 text-[#1E8349]"
                  aria-hidden="true"
                />
                <p className="font-title text-sm font-extrabold text-text">
                  {data.ecoImpact.itemsCirculated}
                </p>
                <p className="text-[10px] font-semibold text-muted">
                  قطعة مستدامة
                </p>
              </div>
            </div>
          </div>

          {/* Subscription & Child Summary Card */}
          <div className="rounded-[26px] border border-border/70 bg-white p-6 shadow-2xs lg:col-span-7">
            <div className="mb-5 flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#eef8f2] px-3 py-1 text-[11px] font-extrabold text-[#1E8349]">
                نشط
              </span>

              <div className="flex items-center justify-start gap-3">
                <div>
                  <h2 className="font-title text-base font-bold text-text sm:text-lg">
                    ملخص الاشتراك والطفل
                  </h2>
                  <p className="text-xs font-medium text-muted">
                    تفاصيل الباقة ومعلومات التوصيل المعتمدة
                  </p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eef8f2] text-[#1E8349]">
                  <LuPackageCheck className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-stretch">
              {/* Mini Grid of 4 Info Tiles */}
              <div className="grid grid-cols-1 gap-3 sm:col-span-7 sm:grid-cols-2">
                <div className="rounded-2xl bg-[#f5f8f6] p-3.5">
                  <div className="mb-1 flex items-center justify-end gap-1.5 text-[11px] font-bold text-[#1E8349]">
                    <span>الباقة المختارة</span>
                    <LuPackageCheck
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-xs font-extrabold text-text">
                    {data.planTitle}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-muted">
                    {data.planFeatures}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#f5f8f6] p-3.5">
                  <div className="mb-1 flex items-center justify-end gap-1.5 text-[11px] font-bold text-[#c27a2c]">
                    <span>الطفل المستفيد</span>
                    <LuBaby className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                  <p className="text-xs font-extrabold text-text">
                    {data.childName}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-muted">
                    {data.childAge} • {data.childSize}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#f5f8f6] p-3.5">
                  <div className="mb-1 flex items-center justify-end gap-1.5 text-[11px] font-bold text-[#c27a2c]">
                    <span>دورة الفوترة</span>
                    <LuCreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                  <p className="text-xs font-extrabold text-text">
                    {data.billingSummary}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-muted">
                    {data.paymentLabel}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#f5f8f6] p-3.5">
                  <div className="mb-1 flex items-center justify-end gap-1.5 text-[11px] font-bold text-[#1E8349]">
                    <span>عنوان التوصيل</span>
                    <LuMapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                  <p className="text-xs font-extrabold text-text">
                    {data.deliveryLocation}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-muted">
                    {data.deliveryMode}
                  </p>
                </div>
              </div>

              {/* Box Preview Image */}
              <div className="relative overflow-hidden rounded-2xl bg-[#f5f6f4] sm:col-span-5">
                <img
                  src={data.planImage}
                  alt={data.planTitle}
                  className="h-full min-h-[190px] w-full object-cover"
                />
                <span className="absolute right-3 bottom-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-extrabold text-text shadow-2xs">
                  {data.planFeatures}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline Section Using StepCard */}
        <div className="rounded-[26px] border border-border/70 bg-white p-6 shadow-2xs ">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef8f2] px-3.5 py-1 text-[11px] font-extrabold text-[#1E8349]">
              <span>{data.estimatedDelivery}</span>
              <LuCalendar className="h-3.5 w-3.5" aria-hidden="true" />
            </span>

            <div className="flex items-center justify-start gap-3">
              <div>
                <h2 className="font-title text-base font-bold text-text sm:text-lg">
                  الجدول الزمني لتجهيز الصندوق الأول
                </h2>
                <p className="text-xs font-medium text-muted">
                  نتابع معك خطوة بخطوة حتى وصول صندوق {data.childName} إلى باب
                  منزلك
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fdeae4] text-[#c25934]">
                <LuTruck className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 ">
            {data.timelineSteps.map((stepItem) => (
              <StepCard key={stepItem.stepNumber} {...stepItem} />
            ))}
          </div>
        </div>

        {/* Bottom Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-muted">
            <span className="text-border">•</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#1E8349] px-6 text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-[#186b3b]"
            >
              <LuLayoutGrid className="h-4 w-4" aria-hidden="true" />
              <span>الانتقال إلى الشاشة الرئيسية</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ConfirmSub;
