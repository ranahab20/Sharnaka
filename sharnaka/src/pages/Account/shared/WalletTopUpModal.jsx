import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LuWallet } from "react-icons/lu";
import Modal from "../../../components/admin/Modal";
import Button from "../../../components/Button";
import { useTopUpWallet } from "../../../hooks/use-wallet";
import { createIdempotencyKey } from "../../../api/payments";
import { formatPrice, formatNumber } from "../../../lib/format";
import { getErrorMessage } from "../../../lib/errors";
import { toast } from "../../../Store/toast-store";

const PRESETS = [25000, 50000, 100000, 250000, 500000];
const MAX_AMOUNT = 10000000;

// Mock wallet top-up (create + confirm). `suggestedAmount` pre-fills the field,
// e.g. the missing amount when a checkout failed for low balance.
function WalletTopUpModal({ open, onClose, onSuccess, suggestedAmount, currentBalance }) {
  if (!open) return null;
  return (
    <TopUpDialog
      onClose={onClose}
      onSuccess={onSuccess}
      suggestedAmount={suggestedAmount}
      currentBalance={currentBalance}
    />
  );
}

function TopUpDialog({ onClose, onSuccess, suggestedAmount, currentBalance }) {
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState(suggestedAmount ? String(Math.ceil(suggestedAmount)) : "");
  const [error, setError] = useState("");
  // Reused on retry so a repeated click never credits twice.
  const [idempotencyKey, setIdempotencyKey] = useState(createIdempotencyKey);
  const topUp = useTopUpWallet();

  const value = Number(amount);

  const submit = (event) => {
    event.preventDefault();
    setError("");
    if (!amount || !Number.isFinite(value) || value < 1) {
      setError("يرجى إدخال مبلغ صحيح أكبر من صفر.");
      return;
    }
    if (value > MAX_AMOUNT) {
      setError(`الحد الأعلى للشحن ${formatPrice(MAX_AMOUNT)} في المرة الواحدة.`);
      return;
    }
    topUp.mutate(
      { amount: Math.round(value), idempotencyKey },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["wallet", "transactions"] });
          setIdempotencyKey(createIdempotencyKey());
          toast.success(`تم شحن المحفظة بمبلغ ${formatPrice(value)}`);
          onSuccess?.(value);
          onClose?.();
        },
        onError: (err) => setError(getErrorMessage(err, "تعذر شحن المحفظة، يرجى المحاولة مجدداً.")),
      },
    );
  };

  return (
    <Modal
      open
      onClose={onClose}
      busy={topUp.isPending}
      title="شحن المحفظة"
      size="sm"
      footer={
        <>
          <Button type="submit" form="wallet-topup-form" disabled={topUp.isPending} className="h-11 px-6 text-sm font-bold">
            {topUp.isPending ? "جاري الشحن..." : "تأكيد الشحن"}
          </Button>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={topUp.isPending}
            className="h-11 px-6 text-sm font-bold"
          >
            إلغاء
          </Button>
        </>
      }
    >
      <form id="wallet-topup-form" onSubmit={submit} noValidate className="space-y-4">
        {currentBalance !== undefined && (
          <div className="flex items-center justify-between rounded-2xl bg-cream px-4 py-3">
            <span className="flex items-center gap-2 text-sm font-bold text-olive">
              <LuWallet className="h-4 w-4" aria-hidden="true" />
              الرصيد الحالي
            </span>
            <span className="font-title text-lg font-bold text-olive">{formatPrice(currentBalance)}</span>
          </div>
        )}

        <div>
          <p className="mb-2 text-sm font-bold text-ink">اختاري مبلغاً</p>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setAmount(String(preset));
                  setError("");
                }}
                className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                  value === preset
                    ? "border-olive bg-olive text-white"
                    : "border-sand-line bg-white text-olive hover:bg-cream"
                }`}
              >
                {formatNumber(preset)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="topup-amount" className="mb-1.5 block text-sm font-bold text-ink">
            أو أدخلي مبلغاً آخر (ل.س)
          </label>
          <input
            id="topup-amount"
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            dir="ltr"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setError("");
            }}
            aria-invalid={Boolean(error)}
            className={`h-11 w-full rounded-xl border px-3 text-left text-sm font-bold focus:outline-none ${
              error ? "border-rose-ink bg-[#fff7f5] dark:bg-rose-soft" : "border-sand-line bg-white focus:border-olive"
            }`}
          />
          {error && (
            <p role="alert" className="mt-1.5 text-xs font-bold text-rose-ink">
              {error}
            </p>
          )}
        </div>

        <p className="rounded-xl bg-sand-deep/60 px-3 py-2 text-xs leading-relaxed text-stone">
          هذا شحن تجريبي: يُضاف المبلغ إلى رصيدك فوراً دون بطاقة دفع حقيقية.
        </p>
      </form>
    </Modal>
  );
}

export default WalletTopUpModal;
