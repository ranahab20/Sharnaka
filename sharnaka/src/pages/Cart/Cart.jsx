import React, { useMemo, useState } from "react";
import {
  LuTruck,
  LuDroplets,
  LuArrowLeft,
  LuLock,
  LuShieldCheck,
  LuRotateCcw,
  LuTrash2,
  LuPlus,
  LuMinus,
  LuTicket,
  LuWallet,
} from "react-icons/lu";
import { FiCheckCircle } from "react-icons/fi";
import SectionHeading from "../../components/SectionHeading";
import Button from "../../components/Button";
import { useNavigate } from "react-router-dom";
import { useCartStore } from "../../store/cart-store";

const FREE_SHIPPING_THRESHOLD = 100000;
const WALLET_AVAILABLE_BALANCE = 25000;

function parseNumericPrice(value, fallback = 0) {
  if (typeof value === "number" && !Number.isNaN(value)) {
    return value;
  }

  if (typeof value === "string") {
    const cleaned = Number(value.replace(/[^\d.-]/g, ""));
    if (!Number.isNaN(cleaned)) return cleaned;
  }

  return fallback;
}

function formatSyp(amount) {
  return `${Number(amount || 0).toLocaleString("en-US")} ل.س`;
}

function Cart({
  walletBalance = WALLET_AVAILABLE_BALANCE,
  onContinueShopping,
  className = "",
}) {
  const cartItems = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeFromCart = useCartStore((state) => state.removeFromCart);

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoFeedback, setPromoFeedback] = useState("");
  const [useWalletCredit, setUseWalletCredit] = useState(false);

  const navigate = useNavigate();

  const normalizedItems = useMemo(
    () =>
      cartItems.map((item) => {
        const unitPrice = parseNumericPrice(
          item.rawPrice ?? item.salePrice ?? item.price,
          0,
        );

        const unitComparePrice = parseNumericPrice(
          item.rawOldPrice ?? item.compareAtPrice ?? item.oldPrice,
          0,
        );

        return {
          ...item,
          title: item.title || item.name || "قطعة ملابس أطفال",
          brand: item.brand || "شرنقة",
          size: item.size || item.ageGroup || "متوفر",
          condition: item.conditionBadge || item.condition || "ممتاز",
          hygieneBadge: item.hygieneBadge || "تعقيم مخبري 100%",
          quantity: item.quantity || 1,
          price: unitPrice,
          compareAtPrice: unitComparePrice > 0 ? unitComparePrice : null,
          waterSavedLiters: item.waterSavedLiters || 400,
          image:
            item.image ||
            item.imageUrl ||
            "https://placehold.co/180x180/e9f5ee/245c43?text=Sharnaqa",
        };
      }),
    [cartItems],
  );

  const totalPieces = useMemo(
    () => normalizedItems.reduce((sum, item) => sum + item.quantity, 0),
    [normalizedItems],
  );

  const subtotal = useMemo(
    () =>
      normalizedItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      ),
    [normalizedItems],
  );

  const originalSubtotal = useMemo(
    () =>
      normalizedItems.reduce(
        (sum, item) =>
          sum + (item.compareAtPrice || item.price) * item.quantity,
        0,
      ),
    [normalizedItems],
  );

  const totalWaterSaved = useMemo(
    () =>
      normalizedItems.reduce(
        (sum, item) => sum + item.waterSavedLiters * item.quantity,
        0,
      ),
    [normalizedItems],
  );

  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100),
  );

  const hasFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0;

  const promoDiscount = useMemo(() => {
    if (!appliedPromo || subtotal === 0) return 0;

    if (appliedPromo.type === "percent") {
      return Math.round(subtotal * appliedPromo.value);
    }

    return Math.min(appliedPromo.value, subtotal);
  }, [appliedPromo, subtotal]);

  const afterPromoTotal = Math.max(0, subtotal - promoDiscount);

  const walletDiscount = useMemo(() => {
    if (!useWalletCredit || afterPromoTotal === 0) {
      return 0;
    }

    return Math.min(walletBalance, afterPromoTotal);
  }, [useWalletCredit, walletBalance, afterPromoTotal]);

  const finalTotal = Math.max(0, afterPromoTotal - walletDiscount);

  const totalSavingsVsNew = Math.max(
    0,
    originalSubtotal - subtotal + promoDiscount + walletDiscount,
  );

  const handleQuantityChange = (id, currentQty, delta) => {
    updateQuantity(id, currentQty + delta);
  };

  const handleRemoveItem = (id) => {
    removeFromCart(id);
  };

  const handleApplyPromo = (e) => {
    e.preventDefault();

    const code = promoInput.trim().toUpperCase();

    if (!code) {
      setPromoFeedback("يرجى إدخال رمز الخصم أولاً.");
      return;
    }

    if (code === "SHARNAQA10" || code === "MAKABERT10") {
      setAppliedPromo({
        code,
        type: "percent",
        value: 0.1,
      });

      setPromoFeedback(`تم تطبيق كود الخصم (${code}) بخصم 10%.`);
    } else {
      setAppliedPromo(null);
      setPromoFeedback("رمز الخصم غير صالح. جرّبي SHARNAQA10.");
    }
  };

  const handleContinue = () => {
    if (onContinueShopping) {
      onContinueShopping();
    } else {
      navigate("/products");
    }
  };

  return (
    <section
      dir="rtl"
      aria-label="سلة التسوق"
      className={`bg-bg2 py-8 text-right text-text sm:py-10 transition-colors duration-300 ${className}`}
    >
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb & Heading */}
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
          <SectionHeading
            title="سلة التسوق"
            subtitle=""
            align="right"
            className="space-y-0"
          />

          <div className="flex items-center gap-2 text-xs font-bold text-text">
            <span>حقيبة المشتريات المستدامة</span>
            <span aria-hidden="true">•</span>
            <span className="text-primary">{totalPieces} قطع مختارة</span>
          </div>
        </div>

        {/* Free Shipping Progress Banner */}
        <div className="mb-6 rounded-[20px] border border-border bg-card px-5 py-4 shadow-2xs">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-extrabold text-primary sm:text-sm">
                {hasFreeShipping
                  ? "مبارك! حصلتِ على شحن مجاني بالكامل"
                  : `أضيفي ${formatSyp(
                      FREE_SHIPPING_THRESHOLD - subtotal,
                    )} للحصول على شحن مجاني`}
              </p>

              <p className="text-[11px] font-medium text-text/75">
                طلبك مؤهل للتوصيل المجاني المعقم لباب المنزل
              </p>

              <div className="h-1.5 w-full max-w-[540px] overflow-hidden rounded-full bg-mint-frame">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{
                    width: `${freeShippingProgress}%`,
                  }}
                />
              </div>
            </div>

            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-bg2 text-primary shadow-2xs">
              <LuTruck className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </div>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Cart Items + Promo & Wallet */}
          <div className="space-y-4 lg:col-span-8">
            {normalizedItems.length === 0 ? (
              <div className="rounded-[24px] border border-border/80 bg-card p-8 text-center shadow-2xs">
                <p className="font-title text-base font-bold text-text">
                  سلة التسوق فارغة حالياً
                </p>

                <p className="mt-1 text-xs font-medium text-text/70">
                  تصفحي القطع المعتمدة والمعقمة لإضافتها إلى حقيبتك.
                </p>

                <div className="mt-4 flex justify-center">
                  <Button
                    type="button"
                    onClick={handleContinue}
                    radius="rounded-xl"
                    className="h-10 !border-transparent !bg-primary px-5 text-xs font-extrabold !text-white dark:!text-[#17241B]"
                  >
                    متابعة التسوق
                  </Button>
                </div>
              </div>
            ) : (
              normalizedItems.map((item) => (
                <article
                  key={item.id}
                  className="rounded-[24px] border border-border/80 bg-card p-4 shadow-2xs sm:p-5"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    {/* Product Image + Info */}
                    <div className="flex items-start gap-4">
                      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-border/60 bg-surface sm:h-28 sm:w-28">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />

                        <span className="absolute top-2 right-2 rounded-md bg-bg2/95 px-2 py-0.5 text-[10px] font-extrabold text-text shadow-2xs">
                          {item.condition}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-right">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-text">
                          <span className="font-extrabold text-primary">
                            {item.brand}
                          </span>

                          <span aria-hidden="true">•</span>

                          <span>المقاس: {item.size}</span>
                        </div>

                        <h2 className="font-title text-sm font-bold text-text sm:text-base">
                          {item.title}
                        </h2>

                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          <span className="inline-flex items-center gap-1 rounded-full bg-mint-frame px-2.5 py-0.5 text-[10px] font-bold text-text">
                            <FiCheckCircle
                              className="h-3 w-3 text-primary"
                              aria-hidden="true"
                            />

                            <span>{item.hygieneBadge}</span>
                          </span>
                        </div>

                        {/* Quantity & Remove */}
                        <div className="flex flex-wrap items-center gap-3 pt-2">
                          <div className="inline-flex items-center rounded-xl border border-border/80 bg-bg2">
                            <button
                              type="button"
                              onClick={() =>
                                handleQuantityChange(item.id, item.quantity, 1)
                              }
                              aria-label="زيادة الكمية"
                              className="flex h-7 w-7 cursor-pointer items-center justify-center text-text/80 transition-colors hover:text-primary"
                            >
                              <LuPlus
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </button>

                            <span className="min-w-6 text-center text-xs font-extrabold text-text">
                              {item.quantity}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                handleQuantityChange(item.id, item.quantity, -1)
                              }
                              aria-label="إنقاص الكمية"
                              className="flex h-7 w-7 cursor-pointer items-center justify-center text-text/80 transition-colors hover:text-primary"
                            >
                              <LuMinus
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold text-text transition-colors hover:text-red-500"
                          >
                            <LuTrash2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />

                            <span>إزالة</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Item Price */}
                    <div className="flex items-baseline justify-between gap-2 border-t border-border/50 pt-3 sm:flex-col sm:items-end sm:justify-start sm:border-t-0 sm:pt-0">
                      <span className="font-title text-base font-extrabold text-primary">
                        {formatSyp(item.price * item.quantity)}
                      </span>

                      {item.compareAtPrice && (
                        <span className="text-[11px] font-medium text-text/55 line-through">
                          {formatSyp(item.compareAtPrice * item.quantity)}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))
            )}

            {/* Promo Code + Wallet Credit */}
            <div className="rounded-[24px] border border-border/80 bg-card p-4 shadow-2xs sm:p-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
                {/* Promo Code */}
                <form
                  onSubmit={handleApplyPromo}
                  className="space-y-2 md:col-span-7"
                >
                  <label
                    htmlFor="promo-code-input"
                    className="flex items-center gap-1.5 text-xs font-extrabold text-text"
                  >
                    <LuTicket
                      className="h-4 w-4 text-primary"
                      aria-hidden="true"
                    />

                    <span>هل لديك كود خصم؟</span>
                  </label>

                  <div className="flex items-center gap-2">
                    <input
                      id="promo-code-input"
                      type="text"
                      dir="ltr"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="أدخلي الكود (مثال: SHARNAQA10)"
                      className="h-10 flex-1 rounded-xl border border-border/90 bg-bg2 px-3 text-left text-xs font-bold text-text placeholder:text-text/50 focus:border-primary focus:bg-surface focus:outline-none"
                    />

                    <Button
                      type="submit"
                      radius="rounded-xl"
                      className="h-10 shrink-0 !border-transparent !bg-primary px-4 text-xs font-extrabold !text-white dark:!text-[#17241B] transition-colors hover:!bg-primary-deep"
                    >
                      تطبيق
                    </Button>
                  </div>

                  {promoFeedback && (
                    <p
                      className={`text-[11px] font-bold ${
                        appliedPromo ? "text-primary" : "text-red-500"
                      }`}
                    >
                      {promoFeedback}
                    </p>
                  )}
                </form>

                {/* Wallet Credit Toggle */}
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-3.5 md:col-span-5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint-frame text-primary">
                      <LuWallet className="h-4 w-4" aria-hidden="true" />
                    </span>

                    <div>
                      <p className="text-xs font-extrabold text-text">
                        محفظة شرنقة
                      </p>

                      <p className="text-[11px] font-extrabold text-primary">
                        الرصيد المتاح: {formatSyp(walletBalance)}
                      </p>

                      <p className="text-[10px] font-medium text-text/70">
                        رصيد مكتسب من استبدال ملابس طفلك السابقة
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={useWalletCredit}
                    aria-label="استخدام رصيد المحفظة"
                    onClick={() => setUseWalletCredit((prev) => !prev)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      useWalletCredit ? "bg-primary" : "bg-border"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        useWalletCredit ? "-translate-x-6" : "-translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <aside className="space-y-4 lg:sticky lg:top-6 lg:col-span-4">
            <div className="rounded-[24px] border border-border/80 bg-card p-5 shadow-2xs">
              <h2 className="font-title mb-4 text-lg font-bold text-text">
                ملخص الطلب
              </h2>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between font-bold text-text/85">
                  <span>المجموع الفرعي ({totalPieces} قطع)</span>
                  <span>{formatSyp(subtotal)}</span>
                </div>

                <div className="flex items-center justify-between font-bold text-text/85">
                  <span>رسوم الشحن والتعقيم</span>

                  <span className="rounded-md bg-surface px-2 py-0.5 text-[11px] font-extrabold text-primary">
                    {hasFreeShipping ? "مجاني" : formatSyp(15000)}
                  </span>
                </div>

                {promoDiscount > 0 && (
                  <div className="flex items-center justify-between font-bold text-primary">
                    <span>خصم الكود ({appliedPromo?.code})</span>

                    <span>- {formatSyp(promoDiscount)}</span>
                  </div>
                )}

                {walletDiscount > 0 && (
                  <div className="flex items-center justify-between font-bold text-primary">
                    <span>رصيد المحفظة</span>

                    <span>- {formatSyp(walletDiscount)}</span>
                  </div>
                )}
              </div>

              {/* Circular Positive Impact Card */}
              <div className="my-4 flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-3.5">
                <div className="space-y-0.5 text-right">
                  <p className="text-[11px] font-extrabold text-primary">
                    أثرك الدائري الإيجابي
                  </p>

                  <p className="text-[11px] leading-relaxed font-bold text-text/85">
                    وفرتِ {formatSyp(totalSavingsVsNew)} مقارنة بالشراء الجديد +
                    حافظتِ على {totalWaterSaved.toLocaleString("en-US")} لتر ماء
                  </p>
                </div>

                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card text-primary shadow-2xs">
                  <LuDroplets className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>

              {/* Final Total Box */}
              <div className="mb-4 flex items-center justify-between rounded-2xl bg-surface px-4 py-3">
                <span className="text-xs font-extrabold text-text">
                  الإجمالي النهائي
                </span>

                <span className="font-title text-lg font-extrabold text-primary">
                  {formatSyp(finalTotal)}
                </span>
              </div>

              {/* Checkout CTA */}
              <Button
                type="button"
                onClick={() => navigate("/completepur")}
                disabled={normalizedItems.length === 0}
                radius="rounded-xl"
                className="flex h-11 w-full items-center justify-center gap-2 !border-transparent !bg-primary text-xs font-extrabold !text-white dark:!text-[#17241B] shadow-2xs transition-colors hover:!bg-primary-deep disabled:opacity-50"
              >
                <span>إتمام الطلب والشراء</span>

                <LuArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Button>

              {/* Continue Shopping */}
              <div className="mt-3 text-center">
                <button
                  type="button"
                  onClick={handleContinue}
                  className="cursor-pointer text-xs font-bold text-text transition-colors hover:text-primary"
                >
                  متابعة التسوق
                </button>
              </div>

              {/* Trust Badges */}
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border/60 pt-4 text-center">
                <div className="flex flex-col items-center gap-1 rounded-xl bg-surface p-2">
                  <LuRotateCcw
                    className="h-4 w-4 text-primary"
                    aria-hidden="true"
                  />

                  <span className="text-[10px] font-bold text-text/80">
                    إرجاع سهل
                  </span>
                </div>

                <div className="flex flex-col items-center gap-1 rounded-xl bg-surface p-2">
                  <LuShieldCheck
                    className="h-4 w-4 text-primary"
                    aria-hidden="true"
                  />

                  <span className="text-[10px] font-bold text-text/80">
                    تعقيم مخبري 100%
                  </span>
                </div>

                <div className="flex flex-col items-center gap-1 rounded-xl bg-surface p-2">
                  <LuLock className="h-4 w-4 text-primary" aria-hidden="true" />

                  <span className="text-[10px] font-bold text-text/80">
                    دفع آمن
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default Cart;
