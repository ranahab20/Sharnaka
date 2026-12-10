import { useState } from "react";
import { Link } from "react-router-dom";
import { LuBox, LuCalendar, LuCirclePause, LuCirclePlay, LuCircleX, LuCreditCard } from "react-icons/lu";
import EmptyState from "../../../components/EmptyState";
import ConfirmDialog from "../../../components/admin/ConfirmDialog";
import StatusPill from "../../../components/admin/StatusPill";
import {
  useCancelSubscription,
  usePauseSubscription,
  usePayMonthlyPayment,
  useResumeSubscription,
} from "../../../hooks/use-subscription";
import { formatDate, formatPrice, toISODate } from "../../../lib/format";
import { getErrorMessage, isInsufficientBalanceError } from "../../../lib/errors";
import { toast } from "../../../Store/toast-store";
import WalletTopUpModal from "../shared/WalletTopUpModal";
import { ActionButton, Card, QueryBlock, SectionTitle } from "../shared/ui";

const ACTIONS = {
  pause: {
    title: "إيقاف الاشتراك مؤقتاً",
    message: "سيتوقف تجهيز الصناديق حتى تستأنفي الاشتراك، وتُمدد مدة الاشتراك ومواعيد الدفعات بعدد أيام التوقف.",
    confirmLabel: "إيقاف مؤقت",
    success: "تم إيقاف الاشتراك مؤقتاً",
  },
  resume: {
    title: "استئناف الاشتراك",
    message: "سيعود الاشتراك فعّالاً ونستأنف تجهيز صناديق طفلك.",
    confirmLabel: "استئناف",
    success: "تم استئناف الاشتراك",
  },
  cancel: {
    title: "إلغاء الاشتراك",
    message: "هل أنتِ متأكدة من إلغاء الاشتراك؟ لن تُجهز صناديق جديدة ولا يمكن التراجع عن الإلغاء.",
    confirmLabel: "إلغاء الاشتراك",
    success: "تم إلغاء الاشتراك",
    danger: true,
  },
};

function nextPendingPayment(subscription) {
  return (subscription.monthlyPayments ?? []).find((payment) => payment.status === "PENDING") ?? null;
}

function SubscriptionCard({ subscription, onAction, onPay, paying }) {
  const payments = subscription.monthlyPayments ?? [];
  const paid = payments.filter((payment) => payment.status === "PAID").length;
  const duration = subscription.plan?.durationMonths ?? payments.length;
  const next = nextPendingPayment(subscription);
  const due = next && toISODate(next.dueAt) <= toISODate(new Date());
  const { status } = subscription;

  return (
    <article className="rounded-[24px] border border-sand-line bg-white p-5" data-testid="subscription-card">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sand-deep text-olive">
            <LuBox className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-title text-lg font-bold text-olive">{subscription.plan?.name}</h3>
            <p className="text-xs text-stone">
              للطفل {subscription.child?.name} · {subscription.plan?.itemsCount} قطعة شهرياً · اشتراك رقم #{subscription.id}
            </p>
          </div>
        </div>
        <StatusPill group="subscription" status={status} />
      </div>

      <dl className="mb-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div className="rounded-xl bg-cream px-3 py-2">
          <dt className="text-[11px] font-bold text-stone">الدفعة الشهرية</dt>
          <dd className="font-bold text-ink">{formatPrice(subscription.plan?.monthlyPrice)}</dd>
        </div>
        <div className="rounded-xl bg-cream px-3 py-2">
          <dt className="text-[11px] font-bold text-stone">البداية</dt>
          <dd className="font-bold text-ink">{formatDate(subscription.startDate)}</dd>
        </div>
        <div className="rounded-xl bg-cream px-3 py-2">
          <dt className="text-[11px] font-bold text-stone">النهاية</dt>
          <dd className="font-bold text-ink">{formatDate(subscription.endDate)}</dd>
        </div>
        <div className="rounded-xl bg-cream px-3 py-2">
          <dt className="text-[11px] font-bold text-stone">الدفعات المسددة</dt>
          <dd className="font-bold text-ink">
            {paid} من {duration}
          </dd>
        </div>
      </dl>

      <div className="mb-4 h-2 overflow-hidden rounded-full bg-sand" aria-hidden="true">
        <div className="h-full rounded-full bg-olive" style={{ width: `${duration ? (paid / duration) * 100 : 0}%` }} />
      </div>

      {status === "PAUSED" && subscription.pausedAt && (
        <p className="mb-3 text-xs font-bold text-stone">متوقف منذ {formatDate(subscription.pausedAt)}</p>
      )}
      {status === "PENDING" && (
        <p className="mb-3 text-xs font-bold text-peach-ink">بانتظار إتمام الدفع. يصبح الاشتراك فعّالاً بعد تأكيد الطلب.</p>
      )}

      {next && status === "ACTIVE" && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sand-line px-3 py-2">
          <span className="flex items-center gap-1.5 text-xs text-stone">
            <LuCalendar className="h-4 w-4" aria-hidden="true" />
            الدفعة رقم {next.cycleNumber}: {formatPrice(next.amount)} · مستحقة في {formatDate(next.dueAt)}
          </span>
          {due && (
            <ActionButton tone="solid" disabled={paying} onClick={() => onPay(next)}>
              <LuCreditCard className="h-3.5 w-3.5" aria-hidden="true" />
              {paying ? "جاري الدفع..." : "ادفعي من المحفظة"}
            </ActionButton>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {status === "ACTIVE" && (
          <ActionButton onClick={() => onAction("pause")}>
            <LuCirclePause className="h-4 w-4" aria-hidden="true" />
            إيقاف مؤقت
          </ActionButton>
        )}
        {status === "PAUSED" && (
          <ActionButton tone="solid" onClick={() => onAction("resume")}>
            <LuCirclePlay className="h-4 w-4" aria-hidden="true" />
            استئناف
          </ActionButton>
        )}
        {["ACTIVE", "PAUSED", "PENDING"].includes(status) && (
          <ActionButton tone="danger" onClick={() => onAction("cancel")}>
            <LuCircleX className="h-4 w-4" aria-hidden="true" />
            إلغاء الاشتراك
          </ActionButton>
        )}
      </div>
    </article>
  );
}

// Active subscriptions: pause, resume, cancel (with confirmation) and monthly payments.
function MySubscriptions({ query, balance }) {
  const [pending, setPending] = useState(null); // { action, subscription }
  const [topUp, setTopUp] = useState(null); // missing amount
  const pause = usePauseSubscription();
  const resume = useResumeSubscription();
  const cancel = useCancelSubscription();
  const pay = usePayMonthlyPayment();
  const mutations = { pause, resume, cancel };
  const items = query.data?.items ?? [];
  const visible = items.filter((sub) => sub.status !== "CANCELLED" && sub.status !== "EXPIRED");
  const past = items.length - visible.length;

  const runAction = () => {
    if (!pending) return;
    const { action, subscription } = pending;
    mutations[action].mutate(subscription.id, {
      onSuccess: () => {
        toast.success(ACTIONS[action].success);
        setPending(null);
      },
      onError: (err) => {
        toast.error(getErrorMessage(err, "تعذر تنفيذ الإجراء."));
        setPending(null);
      },
    });
  };

  const payPayment = (subscription, payment) => {
    pay.mutate(
      { subscriptionId: subscription.id, paymentId: payment.id },
      {
        onSuccess: () => toast.success(`تم دفع الدفعة رقم ${payment.cycleNumber}`),
        onError: (err) => {
          if (isInsufficientBalanceError(err)) setTopUp(Math.max(1, Number(payment.amount) - balance));
          else toast.error(getErrorMessage(err, "تعذر دفع الدفعة."));
        },
      },
    );
  };

  const config = pending ? ACTIONS[pending.action] : null;

  return (
    <section aria-labelledby="my-subscriptions" className="mb-10">
      <SectionTitle
        id="my-subscriptions"
        title="اشتراكاتي"
        subtitle={past > 0 ? `${past} اشتراك سابق (ملغى أو منتهي) غير معروض` : "إدارة باقات أطفالك"}
        action={
          <Link to="/sub" className="text-sm font-bold text-olive underline-offset-4 hover:underline">
            تصفح الباقات
          </Link>
        }
      />
      <QueryBlock query={query} loadingLabel="جاري تحميل الاشتراكات..." errorTitle="تعذر تحميل الاشتراكات">
        {visible.length === 0 ? (
          <Card>
            <EmptyState
              icon={LuBox}
              title="لا يوجد اشتراك فعّال"
              description="اختاري باقة تناسب عمر طفلك لتصلك ملابس معقمة كل شهر."
              action={
                <Link to="/sub" className="inline-flex h-11 items-center rounded-xl bg-olive px-5 text-sm font-bold text-white hover:bg-ink">
                  اختيار باقة
                </Link>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {visible.map((subscription) => (
              <SubscriptionCard
                key={subscription.id}
                subscription={subscription}
                paying={pay.isPending && pay.variables?.subscriptionId === subscription.id}
                onAction={(action) => setPending({ action, subscription })}
                onPay={(payment) => payPayment(subscription, payment)}
              />
            ))}
          </div>
        )}
      </QueryBlock>

      <ConfirmDialog
        open={Boolean(pending)}
        title={config?.title}
        message={config?.message}
        confirmLabel={config?.confirmLabel}
        cancelLabel="رجوع"
        tone={config?.danger ? "danger" : "primary"}
        loading={pending ? mutations[pending.action].isPending : false}
        onConfirm={runAction}
        onClose={() => setPending(null)}
      />
      <WalletTopUpModal
        open={topUp !== null}
        suggestedAmount={topUp ?? undefined}
        currentBalance={balance}
        onClose={() => setTopUp(null)}
      />
    </section>
  );
}

export default MySubscriptions;
