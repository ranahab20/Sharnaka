import { Link, Navigate, useParams } from "react-router-dom";
import {
  LuBox,
  LuCalendar,
  LuCheck,
  LuChevronLeft,
  LuClock,
  LuDroplet,
  LuEye,
  LuLayoutDashboard,
  LuLeaf,
  LuMapPin,
  LuReceipt,
  LuRecycle,
  LuUser,
} from "react-icons/lu";
import heroImage from "../../assets/playing.png";
import Spinner from "../../components/Spinner";
import ErrorState from "../../components/ErrorState";
import EmptyState from "../../components/EmptyState";
import StatusPill from "../../components/admin/StatusPill";
import { useCheckout, useMyCheckouts } from "../../hooks/use-checkout";
import { useProfile } from "../../hooks/use-profile";
import { ageFromBirthDate, formatDate, formatDateLong, formatPrice } from "../../lib/format";

const TIMELINE = [
  { title: "تأكيد الطلب واختيار المقاسات", text: "ثبّتنا مقاس طفلك وتفضيلاته في الملف.", badge: "تم الآن", done: true },
  { title: "تنسيق القطع والفحص المخبري", text: "فحص الجودة والتعقيم بالبخار الآمن لبشرة الأطفال.", badge: "خلال 24 ساعة" },
  { title: "التغليف في الحقيبة القطنية", text: "تغليف أنيق في حقيبة قطنية قابلة لإعادة الاستخدام.", badge: "خلال 48 ساعة" },
  { title: "التسليم عبر المندوب", text: "يصل المندوب لباب المنزل مع إمكانية الإرجاع والاستبدال.", badge: "2-3 أيام عمل" },
];

// /confirmsub without an id: send the parent to the newest paid subscription checkout.
function LatestSubscriptionRedirect() {
  const query = useMyCheckouts({ page: 1, limit: 20 });
  if (query.isLoading) return <Spinner fullPage label="جاري التحميل..." showLabel />;
  const latest = (query.data?.items ?? []).find((c) => c.status === "PAID" && c._count?.subscriptions > 0);
  if (latest) return <Navigate to={`/confirmsub/${latest.id}`} replace />;
  return (
    <EmptyState
      className="min-h-[50vh]"
      title="لا يوجد اشتراك مؤكد لعرضه"
      description="اختاري باقة لطفلك لتبدأ رحلة الخزانة الدائرية."
      action={<Link to="/sub" className="inline-flex h-11 items-center rounded-xl bg-olive px-5 text-sm font-bold text-white">تصفح الباقات</Link>}
    />
  );
}

function ConfirmSub() {
  const { checkoutId } = useParams();
  if (!checkoutId) return <LatestSubscriptionRedirect />;
  return <ConfirmSubDetails checkoutId={checkoutId} />;
}

function ConfirmSubDetails({ checkoutId }) {
  const query = useCheckout(checkoutId);
  const profileQuery = useProfile();

  if (query.isLoading) return <Spinner fullPage label="جاري تحميل تفاصيل الاشتراك..." showLabel />;
  if (query.isError) {
    return (
      <ErrorState
        error={query.error}
        title={query.error?.response?.status === 404 ? "الطلب غير موجود" : "تعذر تحميل تفاصيل الاشتراك"}
        onRetry={query.error?.response?.status === 404 ? undefined : query.refetch}
        className="min-h-[50vh]"
      />
    );
  }

  const checkout = query.data;
  const subscription = checkout?.subscriptions?.[0];
  const paid = checkout?.status === "PAID";
  const profile = profileQuery.data;

  if (!subscription) {
    return (
      <EmptyState
        className="min-h-[50vh]"
        title="هذا الطلب لا يحتوي على اشتراك"
        action={<Link to="/account" className="text-sm font-bold text-olive underline">الذهاب إلى حسابي</Link>}
      />
    );
  }

  const { plan, child } = subscription;
  const firstName = profile?.name?.split(" ")[0] ?? "";
  const reference = `#SUB-${subscription.id}`;
  // The address saved on this checkout wins; the profile address is the fallback.
  const checkoutAddress = checkout.detailedAddress
    ? [checkout.governorate, checkout.area, checkout.detailedAddress].filter(Boolean).join("، ")
    : "";

  return (
    <div className="bg-bg2 py-8 sm:py-10">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <nav aria-label="مسار التنقل" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-stone">
          <Link to="/" className="hover:text-olive">الرئيسية</Link>
          <LuChevronLeft className="h-3 w-3" aria-hidden="true" />
          <Link to="/sub" className="hover:text-olive">باقات الاشتراك</Link>
          <LuChevronLeft className="h-3 w-3" aria-hidden="true" />
          <span className="font-bold text-olive">{paid ? "تم تفعيل الاشتراك بنجاح" : "حالة الاشتراك"}</span>
        </nav>

        <section className="relative mb-8 overflow-hidden rounded-[28px]">
          <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-ink/55" aria-hidden="true" />
          <div className="relative flex flex-col items-center px-6 py-12 text-center text-white sm:py-16">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-white/40 bg-white/15">
              <LuCheck className="h-7 w-7" aria-hidden="true" />
            </span>
            <h1 className="font-title mb-3 text-3xl font-bold sm:text-4xl">
              {paid ? "مبارك! تم تفعيل اشتراكك بنجاح" : "اشتراكك بانتظار الدفع"}
            </h1>
            <p className="mb-5 max-w-2xl rounded-2xl bg-white/15 px-4 py-2 text-sm font-bold backdrop-blur-sm">
              {paid
                ? `أهلاً بعائلة ${firstName} في رحلة أناقة مستدامة لطفلك ${child?.name}. بدأ فريقنا الآن بتجهيز صندوقه الأول بعناية.`
                : "لم يكتمل الدفع بعد. أكملي الاشتراك من صفحة الباقات."}
            </p>
            <div className="flex flex-wrap justify-center gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5">
                <LuReceipt className="h-3.5 w-3.5" aria-hidden="true" />
                رقم الاشتراك: <span dir="ltr">{reference}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5">
                <LuCalendar className="h-3.5 w-3.5" aria-hidden="true" />
                تاريخ التفعيل: {formatDateLong(checkout.payment?.paidAt ?? subscription.startDate)}
              </span>
            </div>
          </div>
        </section>

        <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section aria-labelledby="sub-summary" className="rounded-[24px] border border-sand-line bg-white p-5 sm:p-6 lg:col-span-7">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 id="sub-summary" className="font-title text-xl font-bold text-olive">ملخص الاشتراك والطفل</h2>
                <p className="text-xs text-stone">تفاصيل الباقة ومعلومات التوصيل المعتمدة</p>
              </div>
              <StatusPill group="subscription" status={subscription.status} />
            </div>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-cream p-4">
                <dt className="mb-1 flex items-center gap-1.5 text-xs font-bold text-stone"><LuBox className="h-4 w-4" aria-hidden="true" />الباقة المختارة</dt>
                <dd className="text-sm font-bold text-ink">{plan?.name}</dd>
                <dd className="text-xs text-stone">{plan?.itemsCount} قطعة موسمية · {plan?.durationMonths} شهراً</dd>
              </div>
              <div className="rounded-2xl bg-cream p-4">
                <dt className="mb-1 flex items-center gap-1.5 text-xs font-bold text-stone"><LuUser className="h-4 w-4" aria-hidden="true" />الطفل المستفيد</dt>
                <dd className="text-sm font-bold text-ink">{child?.name}</dd>
                <dd className="text-xs text-stone">{ageFromBirthDate(child?.birthDate)} · الطول {child?.height} سم</dd>
              </div>
              <div className="rounded-2xl bg-cream p-4">
                <dt className="mb-1 flex items-center gap-1.5 text-xs font-bold text-stone"><LuReceipt className="h-4 w-4" aria-hidden="true" />دورة الفوترة</dt>
                <dd className="text-sm font-bold text-ink">شهرية ({formatPrice(plan?.monthlyPrice)})</dd>
                <dd className="text-xs text-stone">
                  دُفع {formatPrice(checkout.total)} من المحفظة · ينتهي {formatDate(subscription.endDate)}
                </dd>
              </div>
              <div className="rounded-2xl bg-cream p-4">
                <dt className="mb-1 flex items-center gap-1.5 text-xs font-bold text-stone"><LuMapPin className="h-4 w-4" aria-hidden="true" />عنوان التوصيل</dt>
                <dd className="text-sm font-bold text-ink" data-testid="confirm-address">
                  {checkoutAddress || profile?.address || "—"}
                </dd>
                {checkout.detailedAddress && (checkout.recipientName || checkout.deliveryPhone) && (
                  <dd className="text-xs text-stone">
                    {checkout.recipientName}
                    {checkout.deliveryPhone && (
                      <>
                        {checkout.recipientName ? " · " : ""}
                        <span dir="ltr">{checkout.deliveryPhone}</span>
                      </>
                    )}
                  </dd>
                )}
                <dd className="text-xs text-stone">
                  التوصيل لباب المنزل مجاناً
                  {checkout.detailedAddress && checkout.preferredDeliveryTime ? ` · ${checkout.preferredDeliveryTime}` : ""}
                </dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="impact" className="rounded-[24px] border border-sand-line bg-sand-deep/60 p-5 sm:p-6 lg:col-span-5">
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-sand-line bg-white px-3 py-1 text-[11px] font-bold text-olive">
              <LuLeaf className="h-3.5 w-3.5" aria-hidden="true" />
              شهادة الأثر البيئي الأولى
            </span>
            <h2 id="impact" className="font-title mb-2 text-xl font-bold text-olive">مساهمتكم تصنع فرقاً</h2>
            <p className="mb-4 text-xs leading-relaxed text-stone">
              باختياركم للاقتصاد الدائري مع شرنقة، تساهم عائلتكم مباشرة في حماية مواردنا الطبيعية وتقليل هدر المنسوجات.
            </p>
            <dl className="grid grid-cols-3 gap-2 text-center">
              {[
                { Icon: LuRecycle, value: plan?.itemsCount ?? 0, label: "قطعة مستدامة شهرياً" },
                { Icon: LuLeaf, value: `${((plan?.itemsCount ?? 0) * 0.35).toFixed(1)} كغ`, label: "انبعاثات أقل" },
                { Icon: LuDroplet, value: `${(plan?.itemsCount ?? 0) * 225}`, label: "لتر ماء موفر" },
              ].map(({ Icon, value, label }) => (
                <div key={label} className="rounded-2xl bg-white p-3">
                  <Icon className="mx-auto mb-1 h-5 w-5 text-olive" aria-hidden="true" />
                  <dd className="font-title text-lg font-bold text-ink">{value}</dd>
                  <dt className="text-[10px] text-stone">{label}</dt>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <section aria-labelledby="timeline" className="mb-10">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="timeline" className="font-title text-xl font-bold text-olive">الجدول الزمني لتجهيز الصندوق الأول</h2>
              <p className="text-xs text-stone">تابعي معنا خطوة بخطوة حتى وصول صندوق {child?.name} إلى باب منزلك</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-peach/40 px-3 py-1 text-xs font-bold text-peach-ink">
              <LuClock className="h-3.5 w-3.5" aria-hidden="true" />
              التسليم المتوقع: خلال 2-3 أيام عمل
            </span>
          </div>
          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TIMELINE.map((step, index) => (
              <li key={step.title} className="rounded-[20px] border border-sand-line bg-sand-deep/60 p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                      step.done && paid ? "bg-olive text-white" : "border border-sand-line bg-white text-olive"
                    }`}
                  >
                    {step.done && paid ? <LuCheck className="h-4 w-4" aria-hidden="true" /> : index + 1}
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-stone">{step.badge}</span>
                </div>
                <h3 className="mb-1 text-sm font-bold text-ink">
                  {index + 1}. {step.title}
                </h3>
                <p className="text-xs leading-relaxed text-stone">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/account"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-olive px-6 text-sm font-bold text-white hover:bg-ink"
          >
            <LuLayoutDashboard className="h-4 w-4" aria-hidden="true" />
            الانتقال إلى حسابي
          </Link>
          <Link
            to="/account#ready-box"
            className="inline-flex h-12 items-center gap-2 rounded-xl border border-sand-line bg-white px-6 text-sm font-bold text-olive hover:bg-cream"
          >
            <LuEye className="h-4 w-4" aria-hidden="true" />
            متابعة صندوقي القادم
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ConfirmSub;
