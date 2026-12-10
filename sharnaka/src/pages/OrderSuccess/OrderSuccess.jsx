import { Link, useParams } from "react-router-dom";
import { LuCheck, LuCircleCheck, LuClock, LuPartyPopper } from "react-icons/lu";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import Spinner from "../../components/Spinner";
import { useCheckout } from "../../hooks/use-checkout";
import { formatDateTime, formatPrice, toNumber } from "../../lib/format";
import { checkoutLines, hasPurchase, hasRental, lineDetail } from "../../components/shop/order-lines";
import { formatDay } from "../../components/shop/rental-dates";

// Progress steps under the title (Figma 822:19917 for rentals).
function Steps({ steps }) {
  return (
    <ol className="mx-auto w-full max-w-sm space-y-4 text-right">
      {steps.map((step, index) => {
        const done = index === 0;
        const current = index === 1;
        return (
          <li key={step} className="flex items-center gap-3">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                done || current ? "bg-olive text-white" : "bg-sand-deep text-olive"
              }`}
            >
              {done ? <LuCheck className="h-4 w-4" aria-hidden="true" /> : index + 1}
            </span>
            <span className={`text-base text-text ${current ? "font-bold" : ""}`}>{step}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Shell({ children }) {
  return (
    <section dir="rtl" className="flex min-h-[70vh] items-start justify-center bg-bg2 px-4 py-12">
      {children}
    </section>
  );
}

// Confirmation page after a paid checkout (purchase, rental or subscription).
function OrderSuccess() {
  const { checkoutId } = useParams();
  const checkoutQuery = useCheckout(checkoutId);
  const checkout = checkoutQuery.data;

  if (checkoutQuery.isLoading) {
    return (
      <Shell>
        <Spinner fullPage showLabel label="جاري تحميل تفاصيل الطلب..." />
      </Shell>
    );
  }
  if (checkoutQuery.isError || !checkout) {
    return (
      <Shell>
        <ErrorState error={checkoutQuery.error} onRetry={checkoutQuery.refetch} title="تعذر تحميل الطلب" />
      </Shell>
    );
  }
  if (checkout.status !== "PAID") {
    return (
      <Shell>
        <EmptyState
          icon={LuClock}
          title="هذا الطلب لم يُدفع بعد"
          description={`الطلب رقم #${checkout.id} غير مكتمل.`}
          action={
            checkout.status === "PENDING" && (
              <Link to={`/checkout?id=${checkout.id}`} className="rounded-xl bg-olive px-5 py-2.5 text-sm font-bold text-white">
                إكمال الدفع
              </Link>
            )
          }
        />
      </Shell>
    );
  }

  const lines = checkoutLines(checkout);
  const isRentalOnly = hasRental(lines) && lines.every((line) => line.type === "RENTAL");
  const total = toNumber(checkout.total) ?? 0;
  const shippingFee = toNumber(checkout.shippingFee) ?? 0;
  const firstRental = lines.find((line) => line.type === "RENTAL");

  const title = isRentalOnly ? "تم تأكيد الحجز" : "تم تأكيد طلبك بنجاح";
  const subtitle = isRentalOnly
    ? `تم حجز ${firstRental.title} من ${formatDay(firstRental.startDate)} إلى ${formatDay(firstRental.endDate)}.`
    : "دُفع المبلغ من رصيد محفظتك وبدأنا تجهيز طلبك.";
  const steps = isRentalOnly
    ? ["اختيار الحجز", "التعقيم بالبخار (مجدول)", "التسليم في موعد الإيجار"]
    : hasPurchase(lines)
      ? ["تأكيد الطلب والدفع", "الفحص والتعقيم والتجهيز", "التوصيل إلى عنوانك"]
      : ["تأكيد الطلب والدفع", "تجهيز الصندوق الأول", "التوصيل"];

  return (
    <Shell>
      <div className="w-full max-w-2xl overflow-hidden rounded-[28px] bg-[#ececea] shadow-md dark:bg-surface-alt">
        <div className="h-3 bg-olive" aria-hidden="true" />
        <div className="flex flex-col items-center gap-6 px-6 py-8 text-center sm:px-10">
          <span className="self-start rounded-full border border-sand-line bg-sand-deep px-4 py-1.5 text-sm font-bold text-text">
            {isRentalOnly ? "رقم الحجز" : "رقم الطلب"}: #{checkout.id}
          </span>

          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-peach text-olive">
            {isRentalOnly ? (
              <LuPartyPopper className="h-11 w-11" aria-hidden="true" />
            ) : (
              <LuCircleCheck className="h-11 w-11" aria-hidden="true" />
            )}
          </span>

          <div>
            <h1 className="font-title text-3xl font-bold text-text">{title}</h1>
            <p className="mt-2 text-base text-text/85">{subtitle}</p>
          </div>

          <Steps steps={steps} />

          <div className="w-full rounded-2xl bg-white/60 p-5 text-right">
            <ul className="divide-y divide-border">
              {lines.map((line) => (
                <li key={line.key} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  {line.image && <img src={line.image} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-text">{line.title}</p>
                    <p className="text-[11px] text-text/70">{lineDetail(line)}</p>
                  </div>
                  <span className="text-sm font-bold text-text">{formatPrice(line.price)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm">
              {shippingFee > 0 && (
                <div className="flex justify-between">
                  <dt className="text-text/75">التوصيل</dt>
                  <dd>{formatPrice(shippingFee)}</dd>
                </div>
              )}
              <div className="flex justify-between font-bold">
                <dt>المدفوع من المحفظة</dt>
                <dd className="font-title text-lg">{formatPrice(total)}</dd>
              </div>
              {checkout.payment?.paidAt && (
                <div className="flex justify-between text-xs text-text/70">
                  <dt>تاريخ الدفع</dt>
                  <dd dir="ltr">{formatDateTime(checkout.payment.paidAt)}</dd>
                </div>
              )}
              {checkout.detailedAddress && (
                <div className="flex justify-between gap-4 text-xs text-text/70">
                  <dt className="shrink-0">عنوان التوصيل</dt>
                  <dd className="text-left">
                    {[checkout.governorate, checkout.area, checkout.detailedAddress].filter(Boolean).join("، ")}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row">
            <Link
              to="/account"
              className="flex flex-1 items-center justify-center rounded-2xl bg-olive px-5 py-3.5 text-base font-bold text-white transition-colors hover:bg-ink"
            >
              عرض حسابي وطلباتي
            </Link>
            <Link
              to={isRentalOnly ? "/rent" : "/products"}
              className="flex flex-1 items-center justify-center rounded-2xl border border-olive bg-white/60 px-5 py-3.5 text-base font-bold text-olive transition-colors hover:bg-white"
            >
              {isRentalOnly ? "تصفّح قطع المناسبات" : "متابعة التسوق"}
            </Link>
          </div>
        </div>
      </div>
    </Shell>
  );
}

export default OrderSuccess;
