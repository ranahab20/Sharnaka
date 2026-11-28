import {
  FaCheckCircle,
  FaBaby,
  FaWalking,
  FaGraduationCap,
} from "react-icons/fa";
import SectionHeading from "../../../components/SectionHeading";
import Button from "../../../components/Button";

const PLANS = [
  {
    id: "newborn",
    ageBadge: "من عمر 0 إلى 12 شهر",
    title: "باقة المواليد الجدد",
    description: "للنمو السريع والتغيير المستمر خلال العام الأول الحسّاس.",
    price: "140,000",
    currency: "ل.س / شهرياً",
    ctaLabel: "اختيار باقة المواليد",
    iconKey: "baby",
    popularBadge: "",
    featured: false,
    features: [
      "8 قطع قطنية عضوية في كل شحنة",
      "تبديل مقاس مجاني مرتين بالموسم",
      "تعقيم طبي لطيف على بشرة الرضيع",
      "تأمين البقع العادية مشمول بالكامل",
    ],
  },
  {
    id: "explorer",
    ageBadge: "من 1 إلى 4 سنوات",
    title: "باقة المستكشف الصغير",
    description: "مثالية لمرحلة المشي واللعب والاستكشاف النشط والحركة الدائمة.",
    price: "195,000",
    currency: "ل.س / شهرياً",
    ctaLabel: "ابدأي اشتراك المستكشف",
    iconKey: "walking",
    popularBadge: "الأكثر توفيراً للعائلات",
    featured: true,
    features: [
      "12 قطعة متنوعة ومريحة للألعاب اليومية",
      "تبديل مقاسات فوري غير محدود",
      "توصيل واسترجاع مجاني من الباب",
      "خصم 20% دائم على متجر المستعمل",
    ],
  },
  {
    id: "elegance",
    ageBadge: "من 5 إلى 8 سنوات",
    title: "باقة الأناقة الكاملة",
    description: "تنسيقات عصرية للمدرسة والزيارات والمناسبات الاجتماعية.",
    price: "240,000",
    currency: "ل.س / شهرياً",
    ctaLabel: "اختيار باقة الأناقة",
    iconKey: "graduation",
    popularBadge: "",
    featured: false,
    features: [
      "15 قطعة متكاملة مع إكسسوارات موسمية",
      "تشمل قطعة مناسبة فاخرة شهرياً",
      "أولوية الحجز لأزياء العيد والاحتفالات",
      "إمكانية الاحتفاظ بأي قطعة بسعر رمزي",
    ],
  },
];

const PLAN_ICONS = {
  baby: FaBaby,
  walking: FaWalking,
  graduation: FaGraduationCap,
};

function SubscriptionSection({ plans = PLANS, onSelectPlan }) {
  return (
    <section className="bg-bg py-16 lg:py-24">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          titleTag="h2"
          size="md"
          align="center"
          eyebrow="باقات اشتراك ذكية"
          eyebrowClass="bg-transparent text-muted px-0 py-0 text-xs font-bold"
          title="خزانة متجددة بدون هدر شهري"
          subtitle="اختاري الباقة المناسبة لعمر طفلك، استلمي القطع نظيفة كالحرير وبدّلي عند تغير مقاسه مجاناً."
          className="mb-14 [&_p]:max-w-2xl"
        />

        <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-3 lg:gap-6">
          {plans.map((plan) => {
            const Icon = PLAN_ICONS[plan.iconKey] || FaBaby;

            return (
              <article
                key={plan.id}
                className={`group relative flex h-full flex-col justify-between rounded-[28px] border p-7 sm:p-8 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary hover:bg-primary hover:text-white hover:shadow-md ${
                  plan.featured
                    ? "border-primary bg-primary text-white shadow-md lg:scale-[1.03]"
                    : "border-border/80 bg-white text-text shadow-sm"
                }`}
              >
                {plan.popularBadge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="inline-block whitespace-nowrap rounded-full bg-[#9e472a] px-4 py-1 text-[11px] font-bold text-white shadow-sm">
                      {plan.popularBadge}
                    </span>
                  </div>
                )}

                <div>
                  {/* Top Icon + Age Badge */}
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <span
                      className={`text-xl transition-colors duration-300 group-hover:text-white ${
                        plan.featured ? "text-white" : "text-muted"
                      }`}
                    >
                      <Icon aria-hidden="true" />
                    </span>

                    <span
                      className={`rounded-full px-3.5 py-1 text-[11px] font-bold transition-colors duration-300 group-hover:bg-white/15 group-hover:text-white ${
                        plan.featured
                          ? "bg-white/15 text-white"
                          : "bg-[#e3f4fc] text-[#2a7da1]"
                      }`}
                    >
                      {plan.ageBadge}
                    </span>
                  </div>

                  {/* Title & Description via SectionHeading */}
                  <SectionHeading
                    titleTag="h3"
                    size="sm"
                    align="right"
                    title={plan.title}
                    subtitle={plan.description}
                    isDark={plan.featured}
                    className="mb-6 gap-2 [&>h3]:transition-colors [&>h3]:duration-300 [&>h3]:group-hover:text-white [&>p]:transition-colors [&>p]:duration-300 [&>p]:group-hover:text-[#e6f4ee]"
                  />

                  {/* Price Row */}
                  <div className="mb-6 flex items-baseline justify-end gap-2 border-b border-current/10 pb-5">
                    <span
                      className={`text-xs font-semibold transition-colors duration-300 group-hover:text-white/80 ${
                        plan.featured ? "text-white/80" : "text-muted"
                      }`}
                    >
                      {plan.currency}
                    </span>
                    <span className="font-title text-4xl font-bold tracking-tight sm:text-[42px]">
                      {plan.price}
                    </span>
                  </div>

                  {/* Features Checklist */}
                  <ul className="space-y-3 text-right text-xs font-semibold sm:text-sm">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2.5">
                        <FaCheckCircle
                          className={`h-4 w-4 shrink-0 transition-colors duration-300 group-hover:text-white ${
                            plan.featured ? "text-white" : "text-primary"
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={`transition-colors duration-300 group-hover:text-white ${
                            plan.featured ? "text-white/95" : "text-text/90"
                          }`}
                        >
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action Button */}
                <div className="mt-8">
                  <Button
                    type="button"
                    onClick={() => onSelectPlan?.(plan)}
                    radius="rounded-full"
                    className={`w-full py-3 text-xs sm:text-sm font-extrabold transition-all duration-300 ${
                      plan.featured
                        ? "!border-white !bg-white !text-primary hover:!bg-[#eef8f3]"
                        : "!border-transparent !bg-[#d5effa] !text-[#267396] group-hover:!bg-white group-hover:!text-primary"
                    }`}
                  >
                    {plan.ctaLabel}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default SubscriptionSection;
