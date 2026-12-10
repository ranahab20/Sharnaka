import { useState } from "react";
import { LuBanknote, LuCircleCheck, LuCreditCard, LuSmartphone, LuWallet } from "react-icons/lu";
import Button from "../../components/Button";
import Spinner from "../../components/Spinner";
import { useTopUpWallet } from "../../hooks/use-wallet";
import { createIdempotencyKey } from "../../api/payments";
import { formatNumber, formatPrice } from "../../lib/format";
import { getErrorMessage } from "../../lib/errors";
import { toast } from "../../Store/toast-store";

// Methods from the design that the backend does not support yet.
const COMING_SOON = [
  { id: "cod", label: "الدفع عند الاستلام", icon: LuBanknote },
  { id: "syriatel", label: "سيريتل كاش", icon: LuSmartphone },
  { id: "mtn", label: "إم تي إن كاش", icon: LuSmartphone },
  { id: "card", label: "البطاقات المصرفية", icon: LuCreditCard },
];

// Inline wallet top-up shown after "Insufficient wallet balance".
// shortfall: the missing amount. onDone: called after the wallet is credited.
export function TopUpPanel({ shortfall, onDone }) {
  const suggested = Math.max(1000, Math.ceil(shortfall / 1000) * 1000);
  const [amount, setAmount] = useState(String(suggested));
  // One key per top-up attempt, so a retry after a network error is not charged twice.
  const [idempotencyKey, setIdempotencyKey] = useState(createIdempotencyKey);
  const topUp = useTopUpWallet();

  const value = Number(amount);
  const invalid = !Number.isFinite(value) || value < 1000;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (invalid) return;
    topUp.mutate(
      { amount: value, idempotencyKey },
      {
        onSuccess: () => {
          toast.success(`تم شحن المحفظة بمبلغ ${formatPrice(value)}.`);
          setIdempotencyKey(createIdempotencyKey());
          onDone?.();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="alert"
      className="space-y-3 rounded-2xl border border-peach bg-peach/40 p-4 text-right"
    >
      <p className="text-sm font-bold text-peach-ink">رصيد المحفظة غير كافٍ لإتمام الطلب.</p>
      <p className="text-xs text-text/80">
        ينقصك {formatPrice(shortfall)}. اشحني المحفظة ثم أكّدي الطلب نفسه مرة أخرى.
      </p>
      <label htmlFor="topup-amount" className="block text-xs font-bold text-text">
        مبلغ الشحن (ل.س)
      </label>
      <input
        id="topup-amount"
        type="number"
        min={1000}
        step={1000}
        dir="ltr"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
        className="h-11 w-full rounded-xl border border-sand-line bg-white px-3 text-right text-sm focus:border-olive focus:outline-none"
      />
      {invalid && <p className="text-xs font-bold text-rose-ink">أقل مبلغ للشحن {formatNumber(1000)} ل.س.</p>}
      <Button
        type="submit"
        disabled={invalid || topUp.isPending}
        className="flex w-full items-center justify-center gap-2 !border-transparent !bg-olive text-sm font-bold !text-white hover:!bg-ink"
      >
        {topUp.isPending && <Spinner size="sm" label="جاري الشحن" />}
        شحن المحفظة
      </Button>
    </form>
  );
}

// Payment method card: wallet only; other methods are shown as "قريباً".
function PaymentSection({ walletBalance, isWalletLoading, total }) {
  const enough = walletBalance >= total;

  return (
    <section aria-labelledby="payment-title" className="rounded-[24px] border border-border bg-cream/60 p-6">
      <h2 id="payment-title" className="mb-5 flex items-center gap-2 font-title text-xl font-bold text-text">
        <LuWallet className="h-5 w-5" aria-hidden="true" />
        طريقة الدفع
      </h2>

      <div role="radiogroup" aria-label="طريقة الدفع" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div
          role="radio"
          aria-checked="true"
          className="flex items-center gap-3 rounded-2xl border-2 border-olive bg-white/70 p-4 sm:col-span-2"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sand-deep text-olive">
            <LuWallet className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="flex-1">
            <p className="font-bold text-text">محفظة شرنقة</p>
            <p className="text-xs text-text/75">
              الرصيد المتاح:{" "}
              <span className="font-bold text-text">{isWalletLoading ? "..." : formatPrice(walletBalance)}</span>
            </p>
            {!isWalletLoading && !enough && (
              <p className="mt-0.5 text-[11px] font-bold text-peach-ink">
                الرصيد أقل من الإجمالي بـ {formatPrice(total - walletBalance)}، يمكنك الشحن عند التأكيد.
              </p>
            )}
          </div>
          <LuCircleCheck className="h-6 w-6 text-olive" aria-hidden="true" />
        </div>

        {COMING_SOON.map((method) => {
          const Icon = method.icon;
          return (
            <div
              key={method.id}
              role="radio"
              aria-checked="false"
              aria-disabled="true"
              className="flex cursor-not-allowed items-center gap-3 rounded-2xl border border-sand-line bg-white/30 p-3 opacity-60"
            >
              <Icon className="h-5 w-5 text-text/70" aria-hidden="true" />
              <span className="flex-1 text-sm font-bold text-text/80">{method.label}</span>
              <span className="rounded-full bg-sand px-2 py-0.5 text-[10px] font-bold text-text/70">قريباً</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default PaymentSection;
