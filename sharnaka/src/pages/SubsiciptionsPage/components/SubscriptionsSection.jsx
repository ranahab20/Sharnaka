import { useNavigate } from "react-router-dom";
import { LuArrowLeft, LuCircleCheck, LuShieldCheck, LuSparkles, LuTruck, LuRefreshCw, LuSprayCan } from "react-icons/lu";
import { featuredIndex, sortPlans } from "../plan-utils";
import Spinner from "../../../components/Spinner";
import ErrorState from "../../../components/ErrorState";
import EmptyState from "../../../components/EmptyState";
import { formatNumber, formatPrice, CURRENCY } from "../../../lib/format";

const TRUST_ITEMS = [
  { text: "شحن واسترجاع مجاني 100%", Icon: LuTruck },
  { text: "تعقيم هيبوالرجينيك 7 مراحل", Icon: LuSprayCan },
  { text: "استبدال مقاس فوري بضغطة زر", Icon: LuRefreshCw },
  { text: "تأمين كامل للبقع العادية", Icon: LuShieldCheck },
];

function planFeatures(plan) {
  return [
    `${plan.itemsCount} قطع ملابس منسقة في كل صندوق شهري`,
    `مدة الاشتراك ${plan.durationMonths} شهراً، تدفعين شهراً بشهر`,
    "تبديل مقاس فوري عند طفرات النمو",
    "توصيل واسترجاع مجاني من باب المنزل",
    "إيقاف مؤقت أو إلغاء في أي وقت",
  ];
}

function SubscriptionsSection({ plansQuery }) {
  const navigate = useNavigate();
  const plans = sortPlans(plansQuery.data);
  const featured = featuredIndex(plans.length);

  // RequireAuth sends logged-out visitors to /login and back here afterwards.
  const choosePlan = (plan) => navigate(`/completesub?planId=${plan.id}`);

  return (
    <section aria-labelledby="plans-title" className="bg-bg2 py-12 sm:py-16">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <div className="mb-4 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-sand-line bg-white px-4 py-1.5 text-xs font-bold text-olive">
            نظام الاشتراك الذكي للملابس الدائرية • سورية • دمشق وباقي المحافظات
          </span>
        </div>
        <h1 id="plans-title" className="font-title mx-auto mb-3 max-w-3xl text-center text-3xl leading-snug font-bold text-olive sm:text-5xl">
          خزانة متجددة تواكب نمو طفلك بدون هدر أو تكديس
        </h1>
        <p className="mx-auto mb-8 max-w-2xl text-center text-sm leading-relaxed text-stone sm:text-base">
          اختاري الباقة الأنسب لعمر واحتياجات طفلك: ملابس قطنية معقمة طبياً تصلك حتى باب بيتك، واستبدال فوري للمقاس
          بمجرد أن يكبر طفلك مع شحن مجاني لكافة المحافظات السورية.
        </p>

        <ul className="mb-10 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {TRUST_ITEMS.map(({ text, Icon }) => (
            <li
              key={text}
              className="flex items-center justify-center gap-2 rounded-xl border border-sand-line bg-white px-3 py-2.5 text-center text-xs font-bold text-olive"
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>

        {plansQuery.isLoading && (
          <div className="flex justify-center py-12 text-olive">
            <Spinner label="جاري تحميل الباقات..." showLabel />
          </div>
        )}
        {plansQuery.isError && <ErrorState error={plansQuery.error} title="تعذر تحميل الباقات" onRetry={plansQuery.refetch} />}
        {!plansQuery.isLoading && !plansQuery.isError && plans.length === 0 && (
          <EmptyState title="لا توجد باقات متاحة حالياً" description="عودي قريباً، نجهز باقات جديدة." />
        )}

        {plans.length > 0 && (
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-3">
            {plans.map((plan, index) => {
              const isFeatured = index === featured;
              return (
                <article
                  key={plan.id}
                  data-testid="plan-card"
                  className={`relative flex h-full flex-col rounded-[28px] border p-6 sm:p-7 ${
                    isFeatured
                      ? "border-olive bg-olive text-white shadow-md lg:-my-4 lg:py-10"
                      : "border-sand-line bg-peach/25 text-ink"
                  }`}
                >
                  {isFeatured && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-peach px-4 py-1 text-xs font-bold text-peach-ink">
                      الاختيار الأكثر طلباً
                    </span>
                  )}
                  <div className="mb-3 flex items-center gap-2">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-full ${
                        isFeatured ? "bg-white/15" : "bg-white"
                      }`}
                    >
                      <LuSparkles className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className={`text-xs font-bold ${isFeatured ? "text-white/80" : "text-stone"}`}>
                      {plan.itemsCount} قطع · {plan.durationMonths} شهراً
                    </span>
                  </div>
                  <h2 className={`font-title mb-2 text-2xl font-bold ${isFeatured ? "text-white" : "text-olive"}`}>
                    {plan.name}
                  </h2>
                  <p className={`mb-5 text-xs leading-relaxed ${isFeatured ? "text-white/80" : "text-stone"}`}>
                    باقة ملابس مختارة بعناية لتواكب نمو طفلك شهراً بعد شهر.
                  </p>

                  <div
                    className={`mb-5 flex items-baseline gap-2 border-b pb-5 ${
                      isFeatured ? "border-white/20" : "border-sand-line"
                    }`}
                  >
                    <span className="font-title text-4xl font-bold">{formatNumber(plan.monthlyPrice)}</span>
                    <span className={`text-xs font-bold ${isFeatured ? "text-white/80" : "text-stone"}`}>
                      {CURRENCY} / شهرياً
                    </span>
                  </div>

                  <ul className="mb-7 space-y-3">
                    {planFeatures(plan).map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-xs font-bold">
                        <LuCircleCheck
                          className={`mt-0.5 h-4 w-4 shrink-0 ${isFeatured ? "text-sage-pale" : "text-olive"}`}
                          aria-hidden="true"
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => choosePlan(plan)}
                    aria-label={`اختيار ${plan.name} بسعر ${formatPrice(plan.monthlyPrice)} شهرياً`}
                    className={`mt-auto flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-bold transition-colors ${
                      isFeatured
                        ? "bg-cream text-olive hover:bg-white"
                        : "border border-sand-line bg-white text-olive hover:bg-cream"
                    }`}
                  >
                    اختيار {plan.name}
                    <LuArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default SubscriptionsSection;
