import { LuCalendar, LuCircleCheck, LuPause, LuRefreshCw, LuShieldCheck, LuShirt, LuTruck, LuWallet } from "react-icons/lu";
import { formatPrice } from "../../../lib/format";
import { featuredIndex, sortPlans } from "../plan-utils";

// Rows that come from each plan; the rest apply to every plan (same service level).
const PLAN_ROWS = [
  { label: "عدد القطع في الصندوق الشهري", Icon: LuShirt, value: (plan) => `${plan.itemsCount} قطع` },
  { label: "مدة الاشتراك", Icon: LuCalendar, value: (plan) => `${plan.durationMonths} شهراً` },
  { label: "الدفعة الشهرية", Icon: LuWallet, value: (plan) => formatPrice(plan.monthlyPrice) },
  {
    label: "إجمالي الاشتراك لكامل المدة",
    Icon: LuWallet,
    value: (plan) => formatPrice(Number(plan.monthlyPrice) * Number(plan.durationMonths)),
  },
];

const SHARED_ROWS = [
  { label: "استبدال المقاس عند طفرات النمو", Icon: LuRefreshCw, text: "متاح لكل صندوق مستلم" },
  { label: "الشحن والاسترجاع لكافة المحافظات", Icon: LuTruck, text: "مجاني من باب المنزل" },
  { label: "فحص وتعقيم كل قطعة", Icon: LuShieldCheck, text: "بروتوكول من 7 مراحل" },
  { label: "إيقاف الاشتراك مؤقتاً أثناء السفر", Icon: LuPause, text: "مرن، وتُمدد المدة تلقائياً" },
];

function ComparisonSection({ plansQuery }) {
  const plans = sortPlans(plansQuery.data);
  if (plans.length === 0) return null;
  const featured = featuredIndex(plans.length);

  const cellClass = (index) =>
    `px-4 py-3 text-center text-xs font-bold sm:text-sm ${index === featured ? "bg-olive/5 text-olive" : "text-ink"}`;

  return (
    <section aria-labelledby="compare-title" className="bg-bg2 pb-12 sm:pb-16">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <h2 id="compare-title" className="font-title mb-2 text-center text-2xl font-bold text-olive sm:text-3xl">
          مقارنة تفصيلية بين مزايا الباقات
        </h2>
        <p className="mb-8 text-center text-sm text-stone">كل ما تحتاجين معرفته لاختيار التجربة الدائرية الأنسب لطفلك</p>

        <div className="overflow-x-auto rounded-[24px] border border-sand-line bg-white">
          <table className="w-full min-w-[640px] border-collapse text-right">
            <thead>
              <tr className="bg-sand-deep">
                <th scope="col" className="px-4 py-4 text-sm font-bold text-olive">
                  الميزة والمعيار
                </th>
                {plans.map((plan, index) => (
                  <th
                    key={plan.id}
                    scope="col"
                    className={`px-4 py-4 text-center text-sm font-bold ${index === featured ? "bg-olive text-white" : "text-olive"}`}
                  >
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PLAN_ROWS.map(({ label, Icon, value }) => (
                <tr key={label} className="border-t border-sand-line">
                  <th scope="row" className="px-4 py-3 text-xs font-bold text-ink sm:text-sm">
                    <span className="flex items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                      {label}
                    </span>
                  </th>
                  {plans.map((plan, index) => (
                    <td key={plan.id} className={cellClass(index)}>
                      {value(plan)}
                    </td>
                  ))}
                </tr>
              ))}
              {SHARED_ROWS.map(({ label, Icon, text }) => (
                <tr key={label} className="border-t border-sand-line">
                  <th scope="row" className="px-4 py-3 text-xs font-bold text-ink sm:text-sm">
                    <span className="flex items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                      {label}
                    </span>
                  </th>
                  {plans.map((plan, index) => (
                    <td key={plan.id} className={cellClass(index)}>
                      <span className="inline-flex items-center gap-1.5">
                        <LuCircleCheck className="h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                        {text}
                      </span>
                    </td>
                  ))}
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
