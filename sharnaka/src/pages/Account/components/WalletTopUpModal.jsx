import React, { useRef, useState } from "react";
import {
  LuWallet,
  LuX,
  LuArrowDownToLine,
  LuLoaderCircle,
} from "react-icons/lu";

import { useTopUpWallet } from "../../../hooks/use-profile";

function WalletTopUpModal({ onClose }) {
  const [amount, setAmount] = useState("");
  const requestRef = useRef(null);

  const {
    mutate: topUp,
    isPending,
    isSuccess,
    error,
    reset,
  } = useTopUpWallet();

  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const numericAmount = Number(amount);

    if (!amount || !Number.isFinite(numericAmount) || numericAmount < 1) {
      return;
    }

    // Keep the same key when retrying the same request.
    // Generate a new key if the amount changes.
    if (!requestRef.current || requestRef.current.amount !== numericAmount) {
      const idempotencyKey =
        globalThis.crypto?.randomUUID?.() ??
        `${Date.now()}-${Math.random().toString(36).slice(2)}`;

      requestRef.current = {
        amount: numericAmount,
        key: idempotencyKey,
      };
    }

    topUp({
      amount: numericAmount,
      idempotencyKey: requestRef.current.key,
    });
  };

  const handleAmountChange = (e) => {
    setAmount(e.target.value);

    if (error) reset();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        dir="rtl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="topup-title"
        className="relative w-full max-w-[460px] overflow-hidden rounded-[26px] border border-border/70 bg-card shadow-2xl"
      >
        {/* Decorative background */}
        <div className="absolute -left-12 -top-12 h-36 w-36 rounded-full bg-primary/10 blur-2xl" />

        <div className="relative p-6 sm:p-8">
          {/* Header */}
          <div className="mb-7 flex items-center justify-between">
            <button
              type="button"
              onClick={handleClose}
              disabled={isPending}
              className="rounded-full p-2 text-text/60 transition hover:bg-bg2 hover:text-text disabled:opacity-40"
              aria-label="إغلاق"
            >
              <LuX size={21} />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <LuWallet size={25} />
              </div>

              <div>
                <h2
                  id="topup-title"
                  className="text-lg font-extrabold text-text"
                >
                  إيداع رصيد
                </h2>
                <p className="text-xs text-text/60">أضف رصيداً إلى محفظتك</p>
              </div>
            </div>
          </div>

          {isSuccess ? (
            /* Success state */
            <div className="py-5 text-center">
              

              <h3 className="mb-2 text-xl font-extrabold text-text">
                تمت عملية الإيداع بنجاح!
              </h3>

              <p className="mb-6 text-sm text-text/60">
                تم إرسال طلب الإيداع بنجاح. يتم تحديث رصيد محفظتك الآن.
              </p>

              <div className="mb-6 rounded-2xl bg-bg2 p-4">
                <p className="mb-1 text-xs text-text/60">المبلغ المودع</p>
                <p className="text-2xl font-extrabold text-primary">
                  {Number(amount).toLocaleString("en-US")} ل.س
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-xl bg-primary px-5 py-3 font-bold text-white transition hover:bg-[#186b3b]"
              >
                حسناً
              </button>
            </div>
          ) : (
            /* Top-up form */
            <form onSubmit={handleSubmit}>
              <div className="mb-6 rounded-2xl border border-primary/15 bg-primary/5 p-4">
                <div className="mb-2 flex items-center justify-end gap-2 text-primary">
                  <span className="text-sm font-bold">محفظة شرنقة</span>
                  <LuWallet size={18} />
                </div>

                <p className="text-xs leading-6 text-text/65">
                  أدخل المبلغ الذي ترغب بإضافته إلى محفظتك للاستفادة منه في
                  خدمات شرنقة.
                </p>
              </div>

              {/* Amount input */}
              <label
                htmlFor="wallet-amount"
                className="mb-2 block text-sm font-bold text-text"
              >
                المبلغ المراد إيداعه
              </label>

              <div className="mb-2 flex items-center overflow-hidden rounded-xl border border-border bg-bg2 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
                <span className="border-r border-border px-4 py-4 text-sm font-bold text-primary">
                  ل.س
                </span>

                <input
                  id="wallet-amount"
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={amount}
                  onChange={handleAmountChange}
                  placeholder="مثلاً 50000"
                  disabled={isPending}
                  className="w-full bg-transparent px-4 py-4 text-right font-bold text-text outline-none placeholder:font-normal placeholder:text-text/35"
                />
              </div>

              <p className="mb-5 text-[11px] text-text/50">
                الحد الأدنى للإيداع هو 1 ليرة سورية.
              </p>

              {/* Error message */}
              {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-600">
                  {error?.response?.data?.message ||
                    error?.message ||
                    "حدث خطأ أثناء عملية الإيداع، حاول مرة أخرى."}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={
                  isPending ||
                  !amount ||
                  !Number.isFinite(Number(amount)) ||
                  Number(amount) < 1
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 font-extrabold text-white shadow-sm transition hover:bg-[#186b3b] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isPending ? (
                  <>
                    <LuLoaderCircle className="animate-spin" size={19} />
                    جارٍ تنفيذ الإيداع...
                  </>
                ) : (
                  <>
                    <LuArrowDownToLine size={19} />
                    تأكيد الإيداع
                  </>
                )}
              </button>

              <p className="mt-4 text-center text-[10px] text-text/45">
                سيتم إرسال طلب الإيداع بشكل آمن إلى الخادم.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default WalletTopUpModal;
