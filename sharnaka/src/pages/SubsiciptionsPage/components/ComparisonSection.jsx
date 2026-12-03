import React from "react";
import {
  LuShirt,
  LuRefreshCw,
  LuSparkles,
  LuTruck,
  LuShieldCheck,
  LuTag,
  LuGift,
  
} from "react-icons/lu";
import SectionHeading from "../../../components/SectionHeading";

const DEFAULT_COMPARISON_ROWS = [
  {
    id: "pieces_count",
    criterion: "عدد القطع الأساسية في الصندوق",
    icon: "shirt",
    newborn: { text: "8 قطع", highlight: false },
    explorer: { text: "12 قطعة منسقة", highlight: true },
    elegance: { text: "15 قطعة فاخرة", highlight: false },
  },
  {
    id: "size_swaps",
    criterion: "عدد مرات استبدال المقاس عند طفرات النمو",
    icon: "swap",
    newborn: { text: "مرتان بالموسم مجاناً", highlight: false },
    explorer: { text: "غير محدود (فوري)", highlight: true },
    elegance: { text: "غير محدود (فوري)", highlight: false },
  },
  {
    id: "stain_coverage",
    criterion: "تغطية تلف وبقع الاستخدام الطفولي اليومي",
    icon: "sparkles",
    newborn: { text: "100% مغطى", highlight: true, showCheck: true },
    explorer: { text: "100% مغطى", highlight: true, showCheck: true },
    elegance: { text: "100% مغطى", highlight: true, showCheck: true },
  },
  {
    id: "free_shipping",
    criterion: "الشحن والاسترجاع المجاني لكافة المحافظات",
    icon: "truck",
    newborn: { text: "مشمول بالكامل", highlight: false },
    explorer: { text: "توصيل باب لباب مجاني", highlight: true },
    elegance: { text: "أولوية شحن سريع مجاني", highlight: false },
  },
  {
    id: "sterilization_protocol",
    criterion: "مستوى الفحص وبروتوكول التعقيم",
    icon: "shield",
    newborn: { text: "تعقيم فائق الحساسية 0+", highlight: false },
    explorer: { text: "بخار هيبوالرجينيك 120°C", highlight: false },
    elegance: {
      text: "أوزون وبخار جاف للأقمشة الراقية",
      highlight: false,
    },
  },
  {
    id: "occasion_credit",
    criterion: "رصيد ملابس المناسبات والأعياد",
    icon: "tag",
    newborn: { text: "–", highlight: false },
    explorer: { text: "خصم 25% على التأجير", highlight: false },
    elegance: { text: "قطعة مناسبات شهرية مجاناً", highlight: true },
  },
  {
    id: "pause_subscription",
    criterion: "تجميد أو إيقاف الاشتراك أثناء السفر",
    icon: "pause",
    newborn: { text: "مرن دون أي غرامة", highlight: false },
    explorer: { text: "مرن بنقرة واحدة", highlight: true },
    elegance: { text: "مرن بنقرة واحدة", highlight: false },
  },
  {
    id: "ownership_gifts",
    criterion: "هدايا تملك قطع بنهاية الاشتراك",
    icon: "gift",
    newborn: { text: "–", highlight: false },
    explorer: { text: "خصم 20% دائم للتملك", highlight: false },
    elegance: { text: "قطعتان هدية كل موسم", highlight: true },
  },
];

function CriterionIcon({ type }) {
  const iconClass = "h-4 w-4 shrink-0 text-[#1E8349]";
  switch (type) {
    case "shirt":
      return <LuShirt className={iconClass} aria-hidden="true" />;
    case "swap":
      return <LuRefreshCw className={iconClass} aria-hidden="true" />;
    case "sparkles":
      return <LuSparkles className={iconClass} aria-hidden="true" />;
    case "truck":
      return <LuTruck className={iconClass} aria-hidden="true" />;
    case "shield":
      return <LuShieldCheck className={iconClass} aria-hidden="true" />;
    case "tag":
      return <LuTag className={iconClass} aria-hidden="true" />;
    case "gift":
    default:
      return <LuGift className={iconClass} aria-hidden="true" />;
  }
}

function ComparisonCell({ cell }) {
  if (!cell) return <span className="text-muted">–</span>;

  return (
    <span
      className={`inline-flex items-center justify-center gap-1.5 text-xs sm:text-[13px] ${
        cell.highlight
          ? "font-extrabold text-[#1E8349]"
          : "font-semibold text-muted"
      }`}
    >
      <span>{cell.text}</span>
    </span>
  );
}

function ComparisonSection({
  rows = DEFAULT_COMPARISON_ROWS,
  columns = [
    { key: "elegance", label: "الأناقة الكاملة (3-8 سنوات)", featured: false },
    { key: "explorer", label: "المستكشف (1-4 سنوات) ★", featured: true },
    { key: "newborn", label: "باقة المواليد (0-12 شهر)", featured: false },
  ],
  className = "",
}) {
  return (
    <section
      dir="ltr"
      aria-label="مقارنة تفصيلية بين مزايا الباقات"
      className={`bg-[#f6f9f7] py-12 text-right sm:py-16 ${className}`}
    >
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="مقارنة تفصيلية بين مزايا الباقات"
          subtitle="كل ما تحتاجين معرفته لاختيار التجربة الدائرية الأكثر راحة لك ولطفلك"
          align="center"
          className="mx-auto mb-8 max-w-2xl"
        />

        <div className="overflow-x-auto rounded-[24px] border border-border/80 bg-white shadow-2xs">
          <table className="w-full min-w-[760px] border-collapse text-center">
            <thead>
              <tr className="border-b border-border/80 bg-[#f2f7f4]">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className={`px-4 py-4 text-xs font-extrabold sm:text-sm ${
                      col.featured
                        ? "bg-[#e7f4ec] text-[#1E8349]"
                        : "text-text/80"
                    }`}
                  >
                    {col.label}
                  </th>
                ))}

                <th
                  scope="col"
                  className="w-[34%] px-5 py-4 text-right text-xs font-extrabold text-text sm:text-sm"
                >
                  الميزة والمعيار
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border/60">
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-[#fafdfb]"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-4 ${
                        col.featured ? "bg-[#f2faf5]/70" : "bg-white"
                      }`}
                    >
                      <ComparisonCell cell={row[col.key]} />
                    </td>
                  ))}

                  <td className="bg-white px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-2.5">
                      <span className="text-xs font-bold text-text sm:text-[13px]">
                        {row.criterion}
                      </span>
                      <CriterionIcon type={row.icon} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default ComparisonSection;
