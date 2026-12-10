import { useState } from "react";
import { LuCalculator, LuLeaf } from "react-icons/lu";
import { formatPrice } from "../../../lib/format";
import { NEW_ITEM_PRICE, featuredIndex, sortPlans } from "../plan-utils";

// "كم توفر عائلتك سنوياً": compares one year of a plan with buying the same items new.
function SavingsSection({ plansQuery }) {
  const plans = sortPlans(plansQuery.data);
  const [selectedId, setSelectedId] = useState(null);
  if (plans.length === 0) return null;

  const plan = plans.find((p) => p.id === selectedId) ?? plans[featuredIndex(plans.length)];
  const months = 12;
  const newCost = Number(plan.itemsCount) * NEW_ITEM_PRICE * months;
  const planCost = Number(plan.monthlyPrice) * months;
  const saving = Math.max(0, newCost - planCost);

  return (
    <section aria-labelledby="savings-title" className="bg-bg2 pb-12 sm:pb-16">
      <div className="mx-auto grid max-w-[1216px] grid-cols-1 items-center gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-sand-line bg-white px-3 py-1 text-xs font-bold text-olive">
            <LuCalculator className="h-3.5 w-3.5" aria-hidden="true" />
            حاسبة التوفير المالي والبيئي
          </span>
          <h2 id="savings-title" className="font-title mb-3 text-2xl font-bold text-olive sm:text-3xl">
            كم توفر عائلتك سنوياً مع نظام "شرنقة"؟
          </h2>
          <p className="mb-5 text-sm leading-relaxed text-stone">
            يمر الطفل بعدة مقاسات خلال عامه الأول وحده. بدلاً من شراء ملابس جديدة تُرتدى لأسابيع قليلة، تحصلين على قطع
            منسقة بمقاس طفلك كل شهر.
          </p>
          <label htmlFor="savings-plan" className="mb-1.5 block text-sm font-bold text-ink">
            الباقة
          </label>
          <select
            id="savings-plan"
            value={plan.id}
            onChange={(e) => setSelectedId(Number(e.target.value))}
            className="h-11 w-full max-w-sm rounded-xl border border-sand-line bg-white px-3 text-sm focus:border-olive focus:outline-none"
          >
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-[24px] border border-sand-line bg-sand-deep/60 p-6">
          <p className="mb-1 text-sm font-bold text-stone">صافي التوفير السنوي التقديري</p>
          <p className="font-title mb-4 text-4xl font-bold text-olive" data-testid="savings-value">
            {formatPrice(saving)}
          </p>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-white px-3 py-2">
              <dt className="text-xs text-stone">شراء {plan.itemsCount * months} قطعة جديدة</dt>
              <dd className="font-bold text-ink">{formatPrice(newCost)}</dd>
            </div>
            <div className="rounded-xl bg-white px-3 py-2">
              <dt className="text-xs text-stone">12 شهراً من {plan.name}</dt>
              <dd className="font-bold text-ink">{formatPrice(planCost)}</dd>
            </div>
          </dl>
          <p className="mt-4 flex items-start gap-2 text-xs text-stone">
            <LuLeaf className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
            تقدير مبني على متوسط سعر القطعة الجديدة في السوق ({formatPrice(NEW_ITEM_PRICE)}).
          </p>
        </div>
      </div>
    </section>
  );
}

export default SavingsSection;
