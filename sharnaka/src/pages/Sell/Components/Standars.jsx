import { Link } from "react-router-dom";
import { LuAward, LuCheck, LuShieldCheck, LuSparkles, LuSprayCan } from "react-icons/lu";
import StatusPill from "../../../components/admin/StatusPill";
import Spinner from "../../../components/Spinner";
import ErrorState from "../../../components/ErrorState";
import { useMyTradeIns } from "../../../hooks/use-tradeIn";
import { firstImageUrl, formatDate, formatPrice, toNumber } from "../../../lib/format";
import { getLabel, SIZE_LABELS, tradeInAttributes } from "../../../lib/labels";

const CRITERIA = [
  { title: "نظيفة وخالية من البقع الدائمة", text: "مغسولة ومكوية بدون أي روائح أو آثار ألوان باهتة.", Icon: LuSparkles },
  { title: "أزرار وسحابات سليمة", text: "جميع السحابات والأزرار والكباسات تعمل بسلاسة تامة.", Icon: LuCheck },
  { title: "ماركات أصلية أو جودة عالية", text: "نقبل الماركات العالمية والمحلية ذات الخامات القطنية الممتازة.", Icon: LuAward },
];

export function AcceptanceCriteria() {
  return (
    <aside aria-labelledby="criteria-title" className="rounded-[24px] border border-sand-line bg-sand-deep/60 p-5 sm:p-6">
      <h2 id="criteria-title" className="font-title mb-2 flex items-center gap-2 text-lg font-bold text-olive">
        <LuShieldCheck className="h-5 w-5" aria-hidden="true" />
        معايير القبول والفحص
      </h2>
      <p className="mb-4 text-xs leading-relaxed text-stone">
        نحرص على تقديم قطع تليق بأطفالنا، لذا تخضع كل قطعة لفحص دقيق لضمان أعلى جودة.
      </p>
      <ul className="space-y-3">
        {CRITERIA.map(({ title, text, Icon }) => (
          <li key={title} className="flex items-start gap-3 rounded-2xl border border-sand-line bg-cream p-3">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
            <span>
              <span className="block text-sm font-bold text-ink">{title}</span>
              <span className="block text-xs text-stone">{text}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex items-start gap-2 text-xs text-stone">
        <LuSprayCan className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
        بعد القبول، نقوم بتعقيم القطعة بالبخار الطبي وتغليفها قبل عرضها في المتجر.
      </p>
    </aside>
  );
}

// Previous trade-in requests of the logged-in parent.
export function MyTradeIns() {
  const query = useMyTradeIns();
  const items = query.data?.items ?? [];

  return (
    <section aria-labelledby="my-tradeins" className="rounded-[24px] border border-sand-line bg-sand-deep/60 p-5 sm:p-6">
      <div className="mb-1 flex items-center justify-between gap-2">
        <h2 id="my-tradeins" className="font-title text-lg font-bold text-olive">تتبع طلبات البيع السابقة</h2>
        {items.length > 0 && (
          <span className="rounded-full bg-peach/50 px-2.5 py-0.5 text-[11px] font-bold text-peach-ink">{items.length} طلبات مسجلة</span>
        )}
      </div>
      <p className="mb-4 text-xs text-stone">تابعي حالة القطع التي أرسلتها وتحديثات الرصيد أولاً بأول</p>

      {query.isLoading && <Spinner label="جاري التحميل..." showLabel />}
      {query.isError && <ErrorState error={query.error} onRetry={query.refetch} />}
      {!query.isLoading && !query.isError && items.length === 0 && (
        <p className="rounded-2xl border border-dashed border-sand-line p-4 text-center text-xs text-stone">لا توجد طلبات بيع بعد.</p>
      )}
      <ul className="space-y-3" data-testid="sell-tradein-list">
        {items.slice(0, 5).map((item) => {
          const credit = toNumber(item.creditValue) ?? 0;
          const image = firstImageUrl(item);
          return (
            <li key={item.id} className="rounded-2xl border border-sand-line bg-cream p-3">
              <div className="mb-2 flex items-start gap-3">
                {image ? (
                  <img src={image} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                ) : (
                  <span className="h-12 w-12 shrink-0 rounded-xl bg-sand-deep" aria-hidden="true" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-1 text-sm font-bold text-ink">{item.description || `طلب بيع #${item.id}`}</span>
                  <span className="block text-xs text-stone">
                    {[getLabel(SIZE_LABELS, item.size), ...tradeInAttributes(item), formatDate(item.createdAt)].join(" · ")}
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <StatusPill group="tradeIn" status={item.status} />
                <span className="text-[11px] font-bold text-stone" dir="ltr">
                  {credit > 0 ? formatPrice(credit) : `#TR-${item.id}`}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
      {items.length > 0 && (
        <Link to="/account?tab=tradeIns#orders" className="mt-4 inline-block text-xs font-bold text-olive underline">
          عرض كل الطلبات في حسابي
        </Link>
      )}
    </section>
  );
}
