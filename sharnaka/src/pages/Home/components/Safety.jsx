import React from "react";
import SectionHeading from "../../../components/SectionHeading";
import icon1 from "../../../assets/icon1.svg";
import icon2 from "../../../assets/icon2.svg";
import icon3 from "../../../assets/icon3.svg";
import icon4 from "../../../assets/icon4.svg";
import icon5 from "../../../assets/Icon.png";

const SAFETY_FEATURES = [
  {
    id: "steam",
    title: "تعقيم بالبخار والحرارة",
    description:
      "يقضي على 99.9% من البكتيريا ومسببات الحساسية للأنسجة الرقيقة.",
    icon: icon4,
  },
  {
    id: "organic",
    title: "منظفات نباتية عضوية",
    description:
      "خالية تماماً من العطور الاصطناعية والكيماويات ومبيضات الكلور.",
    icon: icon3,
  },
  {
    id: "inspection",
    title: "فحص الدرزات والأزرار",
    description:
      "التأكد من متانة السحابات والأزرار لسلامة طفلك التامة أثناء الحركة.",
    icon: icon1,
  },
  {
    id: "seal",
    title: "ختم الضمان المعتمد",
    description:
      "كل شحنة تأتي بختم فحص مرقم وتاريخ التعقيم واسم المشرفة المختصة.",
    icon: icon2,
  },
];

const IMPACT_STATS = [
  {
    id: "water",
    value: "1.8 مليون",
    label: "لتر ماء تم توفيره",
    valueClass: "text-[#b4532a]",
  },
  {
    id: "fabrics",
    value: "3.4 طن",
    label: "أقمشة تم تدويرها",
    valueClass: "text-[#244339]",
  },
];

function Safety({
  features = SAFETY_FEATURES,
  impactStats = IMPACT_STATS,
  goalText = "هدف عام 2025: 5,000 طفل في الدائرة الخضراء",
  progressPercent = 68,
  className = "",
}) {
  const clampedProgress = Math.max(0, Math.min(100, progressPercent));

  return (
    <section className={`bg-bg2 py-16 lg:py-24 ${className}`}>
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        {/* Two-Column Split in RTL: Right side = Heading + 2x2 Safety Cards, Left side = Shared Eco Impact Card */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-7">
          {/* Right Column (7 cols): Section Heading + 2x2 Feature Cards */}
          <div className="lg:col-span-7">
            <SectionHeading
              titleTag="h2"
              size="md"
              align="right"
              eyebrow="الأمان الصحي والنظافة الفائقة"
              eyebrowClass="bg-transparent text-primary px-0 py-0 text-xs font-extrabold"
              title="بروتوكول فحص وتعقيم صارم من 7 مراحل"
              subtitle="نعلم أن صحة بشرة طفلك هي أولويتك المطلقة. لذلك لا تصلك أي قطعة إلا بعد اجتياز فحص مخبري يدوي وغسيل بيولوجي بدرجة حرارة 70 مئوية بمواد مضادة للحساسية."
              className="mb-8 gap-2 [&>p]:max-w-none"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {features.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-row-reverse items-start justify-between gap-4 rounded-[22px] border border-border/80 bg-white p-5 text-right shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="font-title mb-1.5 text-sm font-bold text-text sm:text-[15px]">
                      {item.title}
                    </h3>
                    <p className="text-xs leading-relaxed font-medium text-muted">
                      {item.description}
                    </p>
                  </div>

                  <div
                    style={{ boxShadow: "0 2px 4px rgba(0, 0, 0, 0.25)" }}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#C5EBDA]"
                  >
                    <img
                      src={item.icon}
                      alt=""
                      aria-hidden="true"
                      className="h-6 w-6 object-contain"
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Left Column (5 cols): Shared Environmental Impact Card */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[30px] border border-[#cde5f2] bg-[#CCEDFE] p-6 sm:p-8 shadow-sm">
              {/* Decorative Soft Circles */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-[#c6e2f2]/70"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-12 -left-10 h-36 w-36 rounded-full bg-[#c6e2f2]/60"
              />

              {/* Top Row: Pill Badge on Right, Eco SVG Icon on Left (in RTL) */}
              <div className="relative z-10 mb-5 flex items-center justify-between gap-3">
                <span className="rounded-full border border-white/80 bg-white/10 px-4 py-1 text-[11px] font-bold text-text/80 shadow-2xs">
                  أثرنا البيئي المشترك
                </span>

                <img
                  src={icon5}
                  alt=""
                  aria-hidden="true"
                  className="h-9 w-9 object-contain"
                />
              </div>

              {/* Center Title & Copy */}
              <div className="relative z-10 mb-6 text-center">
                <h3 className="font-title mb-2 text-2xl font-bold text-text sm:text-[26px]">
                  معاً ننقذ كوكب أطفالنا
                </h3>
                <p className="mx-auto max-w-md text-xs leading-relaxed font-medium text-muted sm:text-[13px]">
                  كل قطعة تتبادلونها عبر منصتنا توفر آلاف لترات المياه وتقلل
                  النفايات النسيجية في سوريا.
                </p>
              </div>

              {/* Two Metric Cards */}
              <div className="relative z-10 mb-7 grid grid-cols-2 gap-3.5">
                {impactStats.map((stat) => (
                  <div
                    key={stat.id}
                    className="flex flex-col items-center justify-center rounded-[20px] border border-white/80 bg-white/70 px-3 py-4 text-center shadow-2xs backdrop-blur-2xs"
                  >
                    <span
                      className={`font-title text-xl font-bold sm:text-2xl ${stat.valueClass}`}
                    >
                      {stat.value}
                    </span>
                    <span className="mt-1 text-[11px] font-bold text-muted">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Bottom Goal & Progress Bar */}
              <div className="relative z-10">
                <div className="mb-2 flex items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="text-text/85">{goalText}</span>
                  <span className="text-primary">{clampedProgress}%</span>
                </div>

                <div
                  role="progressbar"
                  aria-valuenow={clampedProgress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={goalText}
                  className="h-2.5 w-full overflow-hidden rounded-full bg-white/75"
                >
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{ width: `${clampedProgress}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Safety;
