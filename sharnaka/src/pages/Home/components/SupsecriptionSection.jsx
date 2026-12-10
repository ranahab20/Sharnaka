import { Link } from "react-router-dom";
import { FaCheckCircle } from "react-icons/fa";
import { LuPackage } from "react-icons/lu";
import SectionHeading from "../../../components/SectionHeading";
import Spinner from "../../../components/Spinner";
import ErrorState from "../../../components/ErrorState";
import EmptyState from "../../../components/EmptyState";
import { usePlans } from "../../../hooks/use-catalog";
import { formatNumber, toNumber } from "../../../lib/format";

function monthsText(months) {
  if (months === 1) return "شهر واحد";
  if (months === 2) return "شهران";
  if (months >= 3 && months <= 10) return `${months} أشهر`;
  return `${months} شهراً`;
}

// Home: active subscription plans from GET /catalog/plans. Each card goes to /sub.
function SubscriptionSection() {
  const { data, isLoading, isError, error, refetch } = usePlans();
  const plans = Array.isArray(data) ? data : [];
  // The middle plan (or the only one) is highlighted, like the Figma plan cards.
  const featuredIndex = plans.length >= 3 ? 1 : -1;

  let content;
  if (isLoading) {
    content = (
      <div className="flex justify-center py-12 text-primary">
        <Spinner label="جاري تحميل الباقات..." showLabel />
      </div>
    );
  } else if (isError) {
    content = (
      <ErrorState
        error={error}
        title="تعذّر تحميل الباقات"
        onRetry={refetch}
        className="rounded-3xl border border-border/80 bg-card"
      />
    );
  } else if (plans.length === 0) {
    content = (
      <EmptyState
        icon={LuPackage}
        title="لا توجد باقات متاحة حالياً"
        description="نعمل على باقات جديدة، عودي قريباً."
        className="rounded-3xl border border-border/80 bg-card"
      />
    );
  } else {
    content = (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan, index) => {
          const featured = index === featuredIndex;
          const items = toNumber(plan.itemsCount) ?? 0;
          const months = toNumber(plan.durationMonths) ?? 0;
          const features = [
            `${items} قطع معقمة في كل صندوق`,
            `مدة الاشتراك ${monthsText(months)}`,
            "تبديل المقاس عند تغيّر مقاس طفلك",
            "توصيل الصندوق حتى باب المنزل",
          ];

          return (
            <article
              key={plan.id}
              className={`relative flex h-full flex-col justify-between rounded-[28px] border p-7 transition-transform duration-300 hover:-translate-y-1 ${
                featured
                  ? "border-olive bg-olive text-white shadow-md"
                  : "border-border/80 bg-card text-text shadow-sm"
              }`}
            >
              {featured && (
                <span className="absolute -top-3.5 right-1/2 translate-x-1/2 whitespace-nowrap rounded-full bg-terracotta px-4 py-1 text-[11px] font-bold text-white shadow-sm">
                  الأكثر طلباً
                </span>
              )}

              <div>
                <h3 className={`font-title text-xl font-bold ${featured ? "text-white" : "text-text"}`}>
                  {plan.name}
                </h3>

                <div className="mt-4 mb-6 flex items-baseline gap-2 border-b border-current/10 pb-5">
                  <span className="font-title text-4xl font-bold tracking-tight">
                    {formatNumber(plan.monthlyPrice)}
                  </span>
                  <span className={`text-xs font-semibold ${featured ? "text-white/80" : "text-text/70"}`}>
                    ل.س / شهرياً
                  </span>
                </div>

                <ul className="space-y-3 text-right text-sm font-semibold">
                  {features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2.5">
                      <FaCheckCircle
                        className={`h-4 w-4 shrink-0 ${featured ? "text-white" : "text-primary"}`}
                        aria-hidden="true"
                      />
                      <span className={featured ? "text-white/95" : "text-text/90"}>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to="/sub"
                className={`mt-8 block w-full rounded-full py-3 text-center text-sm font-extrabold transition-colors ${
                  featured
                    ? "bg-white text-olive hover:bg-cream"
                    : "bg-sage-pale text-olive hover:bg-olive hover:text-white"
                }`}
              >
                اختاري {plan.name}
              </Link>
            </article>
          );
        })}
      </div>
    );
  }

  return (
    <section className="bg-bg2 py-16 lg:py-20">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          titleTag="h2"
          size="md"
          align="center"
          eyebrow="باقات اشتراك ذكية"
          eyebrowClass="bg-transparent text-primary px-0 py-0 text-xs font-extrabold"
          title="خزانة متجددة بدون هدر شهري"
          subtitle="اختاري الباقة المناسبة لطفلك، واستلمي القطع نظيفة ومعقمة، وبدّلي المقاس عندما يكبر."
          className="mb-12 [&_p]:max-w-2xl"
        />

        {content}

        <div className="mt-8 flex justify-center">
          <Link to="/sub" className="text-sm font-bold text-primary underline-offset-4 hover:underline">
            قارني الباقات بالتفصيل
          </Link>
        </div>
      </div>
    </section>
  );
}

export default SubscriptionSection;
