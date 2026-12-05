import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LuCircleCheck,
  LuBaby,
  LuFootprints,
  LuSparkles,
} from "react-icons/lu";
import SectionHeading from "../../../components/SectionHeading";
import Button from "../../../components/Button";
import busIcon from "../../../assets/bus.png";
import icon4Svg from "../../../assets/icon4.svg";
import replaceIcon from "../../../assets/replace.png";
import fileIcon from "../../../assets/file.png";

const BILLING_CYCLES = [
  {
    id: "monthly",
    label: "شهري (مرن)",
    badge: null,
  },
  {
    id: "quarterly",
    label: "فصلي (3 أشهر)",
    badge: "خصم 15% + قطعة هدية",
  },
  {
    id: "annual_newborn",
    label: "سنوي للمواليد",
    badge: "توفير 25%",
  },
];

const TRUST_STRIP_ITEMS = [
  {
    id: "shipping",
    text: "شحن واسترجاع مجاني 100%",
    iconSrc: busIcon,
    isSvg: false,
  },
  {
    id: "sterilization",
    text: "تعقيم هيبوالرجينيك 7 مراحل",
    iconSrc: icon4Svg,
    isSvg: true,
  },
  {
    id: "swap",
    text: "استبدال مقاس فوري بضغطة زر",
    iconSrc: replaceIcon,
    isSvg: false,
  },
  {
    id: "insurance",
    text: "تأمين كامل للبقع العادية",
    iconSrc: fileIcon,
    isSvg: false,
  },
];

const DEFAULT_PLANS = [
  {
    id: "newborn",
    ageBadge: "من عمر 0 إلى 12 شهر",
    title: "باقة المواليد الجدد",
    subtitle: "للنمو السريع والتغيير المستمر خلال العام الأول الحساس.",
    priceByCycle: {
      monthly: 140000,
      quarterly: 119000,
      annual_newborn: 105000,
    },
    unitLabel: "ل.س / شهرياً",
    ctaLabel: "اختيار باقة المواليد",
    featured: false,
    iconType: "baby",
    features: [
      "8 قطع قطنية عضوية في كل شحنة",
      "تبديل مقاس مجاني مرتين بالموسم",
      "تعقيم طبي لطيف على بشرة الرضيع",
      "تأمين البقع العادية مشمول بالكامل",
    ],
  },
  {
    id: "explorer",
    topRibbon: "الأكثر طلباً",
    ageBadge: "من 1 إلى 4 سنوات",
    title: "باقة المستكشف الصغير",
    subtitle: "مثالية لمرحلة المشي واللعب والاستكشاف النشط والحركة الدائمة.",
    priceByCycle: {
      monthly: 195000,
      quarterly: 165000,
      annual_newborn: 146000,
    },
    unitLabel: "ل.س / شهرياً",
    ctaLabel: "ابدأي اشتراك المستكشف",
    featured: true,
    iconType: "explorer",
    features: [
      "12 قطعة متنوعة ومريحة للألعاب اليومية",
      "تبديل مقاسات فوري غير محدود",
      "توصيل واسترجاع مجاني من الباب",
      "خصم 20% دائم على متجر المستعمل",
    ],
  },
  {
    id: "complete_elegance",
    ageBadge: "من 5 إلى 8 سنوات",
    title: "باقة الأناقة الكاملة",
    subtitle:
      "إطلالات متكاملة ومريحة للمدرسة والمناسبات الخاصة والنشاط اليومي.",
    priceByCycle: {
      monthly: 240000,
      quarterly: 204000,
      annual_newborn: 180000,
    },
    unitLabel: "ل.س / شهرياً",
    ctaLabel: "اختيار باقة الأناقة",
    featured: false,
    iconType: "elegance",
    features: [
      "15 قطعة متكاملة مع إكسسوارات موسمية",
      "تشمل قطعة مناسبة فاخرة شهرياً",
      "أولوية الحجز لأزياء العيد والاحتفالات",
      "إمكانية الاحتفاظ بأي قطعة بسعر رمزي",
    ],
  },
];

function PlanBadgeIcon({ type, featured }) {
  const iconClass = featured ? "h-4 w-4 text-white" : "h-4 w-4 text-[#1E8349]";
  if (type === "baby")
    return <LuBaby className={iconClass} aria-hidden="true" />;
  if (type === "explorer")
    return <LuFootprints className={iconClass} aria-hidden="true" />;
  return <LuSparkles className={iconClass} aria-hidden="true" />;
}

function SubscriptionsSection({
  plans = DEFAULT_PLANS,
  onSelectPlan,
  className = "",
}) {
  const [selectedCycle, setSelectedCycle] = useState("quarterly");
  const navigate = useNavigate();

  const handleChoosePlan = (plan, rawPrice) => {
    const selectionPayload = {
      plan,
      billingCycle: selectedCycle,
      price: rawPrice,
    };

    onSelectPlan?.(selectionPayload);
    navigate("/completesub", { state: selectionPayload });
  };

  return (
    <section
      dir="rtl"
      aria-label="باقات الاشتراك"
      className={`bg-[#f6f9f7] py-12 text-right sm:py-16 ${className}`}
    >
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        {/* Top Eyebrow Pill */}
        <div className="mb-4 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#d6e8de] bg-white px-4 py-1.5 text-[11px] font-bold text-[#1E8349] shadow-2xs">
            <span>نظام الاشتراك الذكي للملابس الدائرية</span>
            <span className="text-muted">•</span>
            <span className="text-text/80">سورية • دمشق وباقي المحافظات</span>
          </span>
        </div>

        {/* Section Heading */}
        <SectionHeading
          title={
            <>
              خزانة متجددة تواكب نمو طفلك بدون
              <br />
              هدر أو تكديس
            </>
          }
          subtitle="اختاري الباقة الأنسب لعمر واحتياجات طفلك: ملابس قطنية فاخرة معقمة طبياً تصلك حتى باب بيتك، واستبدال فوري للمقاس بمجرد أن يكبر طفلك مع شحن مجاني مرن لكافة المحافظات السورية."
          align="center"
          className="mx-auto mb-7 max-w-2xl"
        />

        {/* Billing Cycle Segmented Switcher */}
        <div className="mx-auto mb-6 flex max-w-xl justify-center">
          <div
            role="tablist"
            aria-label="مدة الاشتراك"
            className="grid w-full grid-cols-3 gap-1.5 rounded-2xl border border-border/80 bg-[#edf2ef] p-1.5"
          >
            {BILLING_CYCLES.map((cycle) => {
              const isActive = selectedCycle === cycle.id;
              return (
                <button
                  key={cycle.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCycle(cycle.id)}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-xl px-3 py-2 text-center transition-all ${
                    isActive
                      ? "bg-[#1E8349] text-white shadow-xs"
                      : "text-text/80 hover:bg-white/60"
                  }`}
                >
                  <span className="text-xs font-extrabold sm:text-sm">
                    {cycle.label}
                  </span>
                  {cycle.badge && (
                    <span
                      className={`mt-0.5 text-[10px] font-bold ${
                        isActive ? "text-white/90" : "text-[#1E8349]"
                      }`}
                    >
                      {cycle.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4-Item Trust Strip Using Custom Icons */}
        <div className="mb-10 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {TRUST_STRIP_ITEMS.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-center gap-2 rounded-xl border border-border/70 bg-white px-3 py-2.5 text-center shadow-2xs"
            >
              <img
                src={item.iconSrc}
                alt=""
                aria-hidden="true"
                className="h-4 w-4 shrink-0 object-contain"
              />
              <span className="text-[11px] font-bold text-text/85">
                {item.text}
              </span>
            </div>
          ))}
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
          {plans.map((plan) => {
            const rawPrice =
              plan.priceByCycle?.[selectedCycle] ??
              plan.priceByCycle?.monthly ??
              plan.price;
            const formattedPrice =
              typeof rawPrice === "number"
                ? rawPrice.toLocaleString("en-US")
                : rawPrice;

            const isFeatured = Boolean(plan.featured);

            return (
              <div key={plan.id} className="flex flex-col">
                {/* Optional Top Ribbon Above Featured Card */}
                {isFeatured && plan.topRibbon && (
                  <div className="mx-auto -mb-2 z-10 rounded-t-xl bg-[#b83b3b] px-4 py-1 text-[11px] font-extrabold text-white">
                    {plan.topRibbon}
                  </div>
                )}

                <article
                  className={`relative flex h-full flex-col justify-between overflow-hidden rounded-[26px] p-6 transition-all sm:p-7 ${
                    isFeatured
                      ? "bg-[#197a43] text-white shadow-md ring-2 ring-[#197a43]"
                      : "border border-border/80 bg-white text-text shadow-2xs"
                  }`}
                >
                  {/* Top Decorative Ribbon Corner Accent */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-0 left-5 h-9 w-7 rounded-b-md ${
                      isFeatured ? "bg-[#b83b3b]/90" : "bg-[#9e2a2b]"
                    }`}
                  />

                  <div>
                    {/* Plan Icon + Age Group Badge */}
                    <div className="mb-4 flex items-center justify-start gap-2.5">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-full ${
                          isFeatured ? "bg-white/15" : "bg-[#eef8f2]"
                        }`}
                      >
                        <PlanBadgeIcon
                          type={plan.iconType}
                          featured={isFeatured}
                        />
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                          isFeatured
                            ? "bg-white/15 text-white"
                            : "bg-[#f2f6f4] text-muted"
                        }`}
                      >
                        {plan.ageBadge}
                      </span>
                    </div>

                    {/* Title & Subtitle */}
                    <h3
                      className={`font-title mb-1.5 text-xl font-bold ${
                        isFeatured ? "text-white" : "text-text"
                      }`}
                    >
                      {plan.title}
                    </h3>
                    <p
                      className={`mb-5 text-xs leading-relaxed font-medium ${
                        isFeatured ? "text-white/80" : "text-muted"
                      }`}
                    >
                      {plan.subtitle}
                    </p>

                    {/* Price Block */}
                    <div
                      className={`mb-5 flex items-baseline justify-end gap-2 border-b pb-5 ${
                        isFeatured ? "border-white/15" : "border-border/70"
                      }`}
                    >
                      <span
                        className={`text-xs font-bold ${
                          isFeatured ? "text-white/80" : "text-muted"
                        }`}
                      >
                        {plan.unitLabel || "ل.س / شهرياً"}
                      </span>
                      <span
                        className={`font-title text-3xl font-bold sm:text-[32px] ${
                          isFeatured ? "text-white" : "text-text"
                        }`}
                      >
                        {formattedPrice}
                      </span>
                    </div>

                    {/* Features Checklist */}
                    <ul className="mb-7 space-y-3">
                      {plan.features?.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-center justify-end gap-2.5 text-xs font-bold"
                        >
                          <span
                            className={
                              isFeatured ? "text-white/95" : "text-text/85"
                            }
                          >
                            {feature}
                          </span>
                          <LuCircleCheck
                            className={`h-4 w-4 shrink-0 ${
                              isFeatured ? "text-[#9be7bc]" : "text-[#1E8349]"
                            }`}
                            aria-hidden="true"
                          />
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA Button */}
                  <Button
                    type="button"
                    onClick={() => handleChoosePlan(plan, rawPrice)}
                    radius="rounded-xl"
                    className={`flex h-11 w-full items-center justify-center text-xs font-extrabold transition-colors ${
                      isFeatured
                        ? "!border-transparent !bg-white !text-[#197a43] hover:!bg-[#f1f8f4]"
                        : "!border-border/90 !bg-[#f6f9f7] !text-text hover:!bg-[#eaf2ed]"
                    }`}
                  >
                    {plan.ctaLabel}
                  </Button>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default SubscriptionsSection;
