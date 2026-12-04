import React from "react";
import {
  LuShieldCheck,
  LuSparkles,
  LuAward,
  LuMicroscope,
} from "react-icons/lu";

const ACCEPTANCE_CRITERIA = [
  {
    id: "clean-spotless",
    title: "نظيفة وخالية من البقع الدائمة",
    description: "مغسولة ومكوية بدون أي روائح أو آثار ألوان باهتة.",
    Icon: LuSparkles,
  },
  {
    id: "working-fasteners",
    title: "أزرار وسحابات سليمة",
    description: "جميع السحابات، الأزرار والكباسات تعمل بسلاسة تامة.",
    Icon:LuAward,
  },
  {
    id: "trusted-brands",
    title: "ماركات أصلية أو جودة عالية",
    description:
      "نقبل الماركات العالمية والمحلية ذات الخامات القطنية الممتازة.",
    Icon: LuAward,
  },
];

function Standars({ className = "" }) {
  return (
    <aside
      dir="rtl"
      aria-label="معايير القبول والفحص"
      className={`rounded-[24px] border border-border/80 bg-white dark:bg-surface p-5 text-right shadow-2xs sm:p-6 ${className}`}
    >
      {/* العنوان الرئيسي وأيقونة الدرع */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="font-title text-base font-bold text-text sm:text-lg">
          معايير القبول والفحص
        </h2>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#eef8f2] dark:bg-surface-alt text-[#1E8349]">
          <LuShieldCheck className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>

      {/* النص التمهيدي */}
      <p className="mb-4 text-[11px] leading-relaxed font-medium text-muted">
        نحرص في ما كبرت على تقديم قطع تليق بأطفالنا، لذا تخضع كل قطعة لفحص دقيق
        لضمان أعلى جودة.
      </p>

      {/* قائمة معايير القبول */}
      <div className="space-y-2.5">
        {ACCEPTANCE_CRITERIA.map(({ id, title, description, Icon }) => (
          <div
            key={id}
            className="flex items-start justify-between gap-3 rounded-2xl border border-[#e3f0e8] dark:border-border/70 bg-[#f4faf6] dark:bg-surface-alt p-3.5"
          >
            <div className="space-y-0.5">
              <h3 className="text-xs font-extrabold text-text">{title}</h3>
              <p className="text-[11px] leading-relaxed font-medium text-muted">
                {description}
              </p>
            </div>
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e3f4ea] dark:bg-surface text-[#1E8349]">
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
        ))}
      </div>

      {/* ملاحظة التعقيم بعد القبول */}
      <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#f5e3d8] bg-[#fdf6f1] dark:bg-surface-alt p-3.5">
        <LuMicroscope
          className="mt-0.5 h-4 w-4 shrink-0 text-[#c26a2d]"
          aria-hidden="true"
        />
        <p className="text-[11px] leading-relaxed font-bold text-[#9c5221]">
          بعد القبول، نقوم بتعقيم القطعة بالبخار الطبي وتغليفها قبل عرضها في
          المتجر.
        </p>
      </div>
    </aside>
  );
}

export default Standars;
