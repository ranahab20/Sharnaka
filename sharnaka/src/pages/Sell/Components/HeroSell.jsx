import React from "react";
import { LuTruck, LuShieldCheck, LuPiggyBank, LuLeaf } from "react-icons/lu";
import SectionHeading from "../../../components/SectionHeading";
import sellImg from "../../../assets/sell.jpg";

const SELL_STEPS = [
  {
    step: 1,
    title: "تفاصيل القطعة",
    description: "النوع، الماركة، المقاس والحالة",
    active: true,
  },
  {
    step: 2,
    title: "صور القطعة",
    description: "أمامية، خلفية، وبطاقة المقاس",
    active: false,
  },
  {
    step: 3,
    title: "طريقة استلام الرصيد",
    description: "محفظة شرنقة أو نقداً",
    active: false,
  },
];

function HeroSell({ activeStep = 1, onStepClick, className = "" }) {
  return (
    <section
      dir="rtl"
      aria-label="بيع ملابس الأطفال"
      className={`bg-surface text-right border-b border-border/70 transition-colors ${className}`}
    >
      <div className="mx-auto max-w-[1216px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Main Hero Grid: Right Content (7 cols) + Left Photo Card (5 cols) */}
        <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-8">
          {/* Right Column in RTL: Eyebrow, Heading, Description & Benefits */}
          <div className="space-y-4 lg:col-span-7">
            {/* Top Pill Badge */}
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#cce7d7] bg-[#e9f6ee] dark:bg-surface-alt px-3.5 py-1.5 text-[11px] font-extrabold text-[#156336] dark:text-[#7de2a6]">
                <LuTruck
                  className="h-3.5 w-3.5 text-[#1E8349]"
                  aria-hidden="true"
                />
                <span>استلام مجاني من باب المنزل</span>
              </span>
            </div>

            {/* Main Headline & Subtitle */}
            <div className="space-y-2.5">
              <SectionHeading
                title="بيعي ملابس طفلك التي لم تعد تناسبه"
                subtitle=""
                align="right"
                className="space-y-0"
              />
              <p className="max-w-[540px] text-xs leading-relaxed font-medium text-muted sm:text-sm">
                حوّلي القطع النظيفة والمرتبة في خزانة طفلك إلى رصيد فوري في
                محفظتك لتجديد مقاساته، أو استلمي قيمتها نقداً بكل سهولة وأمان.
              </p>
            </div>

            {/* Two Highlight Features Row */}
            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2 sm:gap-5">
              {/* Fair Evaluation */}
              <div className="flex items-start justify-start gap-3 text-right">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d6ede0] bg-white dark:bg-surface-alt text-[#1E8349] shadow-2xs">
                  <LuShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="space-y-0.5">
                  <h2 className="font-title text-xs font-extrabold text-text sm:text-sm">
                    تقييم عادل وسريع
                  </h2>
                  <p className="text-[11px] font-medium text-muted">
                    خلال 24 ساعة من الاستلام
                  </p>
                </div>
              </div>

              {/* +15% Wallet Bonus */}
              <div className="flex items-start justify-start gap-3 text-right">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d6ede0] bg-white dark:bg-surface-alt text-[#1E8349] shadow-2xs">
                  <LuPiggyBank className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="space-y-0.5">
                  <h2 className="font-title text-xs font-extrabold text-text sm:text-sm">
                    +15% رصيد إضافي
                  </h2>
                  <p className="text-[11px] font-medium text-muted">
                    عند اختيار محفظة شرنقة
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Left Column in RTL: Framed Image + Bottom Counter Overlay */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[26px] border-4 border-white dark:border-surface-alt bg-white dark:bg-surface-alt shadow-md">
              <img
                src={sellImg}
                alt="ملابس أطفال مرتبة ومجهزة للبيع وإعادة التدوير"
                className="aspect-[16/10] w-full object-cover"
              />

              {/* Bottom Overlay Stat Card */}
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/95 dark:bg-surface/95 px-3.5 py-2.5 shadow-sm backdrop-blur-xs">
                <span className="shrink-0 rounded-full bg-[#e8f6ee] dark:bg-surface-alt px-2.5 py-1 text-[10px] font-extrabold text-[#156336] dark:text-[#7de2a6]">
                  مضمون 100%
                </span>

                <div className="flex items-center gap-2.5 text-right">
                  <div>
                    <p className="text-xs font-extrabold text-text">
                      أكثر من 4,200 قطعة
                    </p>
                    <p className="text-[10px] font-medium text-muted">
                      تم تدويرها بأمان هذا الشهر
                    </p>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e8f6ee] dark:bg-surface-alt text-[#1E8349]">
                    <LuLeaf className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 3-Step Strip */}
        <div className="mt-7 rounded-[22px] border border-border/80 bg-white dark:bg-surface-alt p-3 shadow-2xs sm:p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {SELL_STEPS.map((item) => {
              const isCurrent = item.step === activeStep;
              const StepTag = onStepClick ? "button" : "div";

              return (
                <StepTag
                  key={item.step}
                  {...(onStepClick
                    ? {
                        type: "button",
                        onClick: () => onStepClick(item.step),
                      }
                    : {})}
                  className={`flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-right transition-colors ${
                    isCurrent
                      ? "bg-[#f3f9f5] dark:bg-surface"
                      : "bg-[#f9fbfa] dark:bg-bg/50"
                  } ${onStepClick ? "cursor-pointer hover:bg-[#eef7f2]" : ""}`}
                >
                  <div className="space-y-0.5">
                    <p
                      className={`text-xs font-extrabold ${
                        isCurrent ? "text-text" : "text-text/85"
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="text-[11px] font-medium text-muted">
                      {item.description}
                    </p>
                  </div>

                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                      isCurrent
                        ? "bg-[#1E8349] text-white"
                        : "bg-[#e3f1e8] dark:bg-surface text-[#1E8349]"
                    }`}
                  >
                    {item.step}
                  </span>
                </StepTag>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSell;
