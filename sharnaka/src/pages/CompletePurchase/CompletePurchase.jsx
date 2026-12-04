import React, { useMemo, useState } from "react";
import {
  LuTruck,
  LuBanknote,
  LuArrowLeft,
  LuLock,
  LuShieldCheck,
  LuLeaf,
  LuChevronDown,
  LuCheck,
} from "react-icons/lu";
import SectionHeading from "../../components/SectionHeading";
import Button from "../../components/Button";

const DEFAULT_CHECKOUT_ITEMS = [
  {
    id: "item-1",
    title: "رومبر كتان عضوي بأزرار خشبية",
    size: "12-18 شهراً",
    price: 65000,
    quantity: 1,
    image: "https://placehold.co/120x120/f3efe8/4b3f33?text=Organic+Linen",
  },
  {
    id: "item-2",
    title: "كنزة تريكو قطنية ناعمة بلون المريمية",
    size: "2-3 سنوات",
    price: 85000,
    quantity: 1,
    image: "https://placehold.co/120x120/e7efe8/2f4c39?text=Sage+Knit",
  },
];

const GOVERNORATE_AREAS = {
  دمشق: ["المالكي", "أبو رمانة", "المزرعة", "كفرسوسة", "القصاع"],
  "ريف دمشق": ["جرمانا", "قدسيا", "صحنايا", "داريا"],
  حلب: ["الفرقان", "الشهباء", "حلب الجديدة", "الجميلية"],
  حمص: ["الإنشاءات", "عكرمة", "الغوطة", "الزهراء"],
  اللاذقية: ["المشروع السابع", "الزراعة", "الأوقاف", "الصليبة"],
};

const DELIVERY_TIME_SLOTS = [
  "مساءً (4:00 م - 8:00 م)",
  "صباحاً (10:00 ص - 1:00 م)",
  "بعد الظهر (1:00 م - 4:00 م)",
];

const PAYMENT_METHODS = [
  {
    id: "syriatel_cash",
    title: "سيريتل كاش",
    subtitle: "تحويل مباشر وسريع",
    badge: "SC",
    badgeStyle: "bg-[#e3f4ea] text-[#1E8349]",
    tag: null,
  },
  {
    id: "cash_on_delivery",
    title: "الدفع عند الاستلام",
    subtitle: "الدفع عند استلام الطلب",
    badge: null,
    badgeStyle: "",
    tag: "نقدي",
  },
  {
    id: "mtn_cash",
    title: "إم تي إن كاش",
    subtitle: "محفظة إلكترونية",
    badge: "MC",
    badgeStyle: "bg-[#eef1f4] text-[#334155]",
    tag: null,
  },
  {
    id: "bank_cards",
    title: "البطاقات المصرفية",
    subtitle: "بطاقة ائتمان / مدفوعة مقدماً",
    badge: null,
    badgeStyle: "",
    tag: "بطاقة",
  },
];

function formatSyp(amount) {
  return `${Number(amount || 0).toLocaleString("en-US")} ل.س`;
}

function CompletePurchase({
  items,
  shippingFee = 0,
  discount = 0,
  waterSavedLiters = 1250,
  carbonSavedKg = 4.2,
  initialShipping = {},
  onConfirmOrder,
  onBackToCart,
  className = "",
}) {
  const checkoutItems = items?.length ? items : DEFAULT_CHECKOUT_ITEMS;

  const initialGov = initialShipping.governorate || "دمشق";
  const initialAreas = GOVERNORATE_AREAS[initialGov] || ["المالكي"];

  const [governorate, setGovernorate] = useState(initialGov);
  const [area, setArea] = useState(initialShipping.area || initialAreas[0]);
  const [detailedAddress, setDetailedAddress] = useState(
    initialShipping.detailedAddress ||
      "شارع عبد المنعم رياض، بناء رقم 14، الطابق الثالث",
  );
  const [phone, setPhone] = useState(initialShipping.phone || "0933456789");
  const [deliveryTime, setDeliveryTime] = useState(
    initialShipping.deliveryTime || DELIVERY_TIME_SLOTS[0],
  );
  const [paymentMethod, setPaymentMethod] = useState("syriatel_cash");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const areaOptions = useMemo(
    () => GOVERNORATE_AREAS[governorate] || ["المركز"],
    [governorate],
  );

  const itemsSubtotal = useMemo(
    () =>
      checkoutItems.reduce(
        (sum, item) => sum + item.price * (item.quantity || 1),
        0,
      ),
    [checkoutItems],
  );

  const finalTotal = Math.max(0, itemsSubtotal + shippingFee - discount);

  const handleGovernorateChange = (e) => {
    const nextGov = e.target.value;
    setGovernorate(nextGov);
    const nextAreas = GOVERNORATE_AREAS[nextGov] || ["المركز"];
    setArea(nextAreas[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (
      !governorate.trim() ||
      !area.trim() ||
      !detailedAddress.trim() ||
      !phone.trim()
    ) {
      setErrorMessage("يرجى تعبئة جميع حقول معلومات التوصيل المطلوبة.");
      return;
    }

    const orderPayload = {
      shipping: {
        governorate: governorate.trim(),
        area: area.trim(),
        detailedAddress: detailedAddress.trim(),
        phone: phone.trim(),
        deliveryTime,
      },
      paymentMethod,
      items: checkoutItems,
      itemsSubtotal,
      shippingFee,
      discount,
      finalTotal,
    };

    setIsSubmitting(true);
    try {
      await onConfirmOrder?.(orderPayload);
    } catch (err) {
      setErrorMessage(
        err?.message || "تعذر إتمام الطلب، يرجى المحاولة مرة أخرى.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      dir="rtl"
      aria-label="إتمام الطلب والشراء"
      className={`bg-[#f6f9f7] py-8 text-right sm:py-10 ${className}`}
    >
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        {/* Top Header Row: Title on Right, Security & Hygiene Badges on Left */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <p className="text-[11px] font-extrabold text-[#1E8349]">
              الخطوة الأخيرة من التسوق الآمن
            </p>
            <SectionHeading
              title="إتمام الطلب والشراء"
              subtitle=""
              align="right"
              className="space-y-0"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d8ece0] bg-white px-3.5 py-1.5 text-[11px] font-extrabold text-[#156336] shadow-2xs">
              <LuLock
                className="h-3.5 w-3.5 text-[#1E8349]"
                aria-hidden="true"
              />
              <span>دفع آمن 100%</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d8ece0] bg-white px-3.5 py-1.5 text-[11px] font-extrabold text-[#156336] shadow-2xs">
              <LuShieldCheck
                className="h-3.5 w-3.5 text-[#1E8349]"
                aria-hidden="true"
              />
              <span>تعقيم معتمد</span>
            </span>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-5 rounded-2xl border border-[#f3c6c2] bg-[#fff2f0] px-4 py-3 text-xs font-bold text-[#c25934]"
          >
            {errorMessage}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
        >
          {/* Right Column in RTL (8 cols): Shipping Info + Payment Method */}
          <div className="space-y-6 lg:col-span-8">
            {/* Shipping Information Card */}
            <div className="rounded-[24px] border border-border/80 bg-white p-5 shadow-2xs sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <LuTruck
                    className="h-5 w-5 text-[#1E8349]"
                    aria-hidden="true"
                  />
                  <h2 className="font-title text-base font-bold text-text sm:text-lg">
                    معلومات التوصيل
                  </h2>
                </div>
                {onBackToCart && (
                  <button
                    type="button"
                    onClick={onBackToCart}
                    className="cursor-pointer text-xs font-bold text-[#1E8349] hover:underline"
                  >
                    تعديل السلة
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Governorate */}
                <div>
                  <label
                    htmlFor="checkout-governorate"
                    className="mb-1.5 block text-xs font-bold text-text"
                  >
                    المحافظة
                  </label>
                  <div className="relative">
                    <select
                      id="checkout-governorate"
                      value={governorate}
                      onChange={handleGovernorateChange}
                      className="h-11 w-full appearance-none rounded-xl border border-border/90 bg-white pr-3.5 pl-9 text-right text-xs font-bold text-text focus:border-[#1E8349] focus:outline-none"
                    >
                      {Object.keys(GOVERNORATE_AREAS).map((gov) => (
                        <option key={gov} value={gov}>
                          {gov}
                        </option>
                      ))}
                    </select>
                    <LuChevronDown
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {/* Area / Neighborhood */}
                <div>
                  <label
                    htmlFor="checkout-area"
                    className="mb-1.5 block text-xs font-bold text-text"
                  >
                    المنطقة
                  </label>
                  <div className="relative">
                    <input
                      id="checkout-area"
                      type="text"
                      list="checkout-area-list"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      placeholder="المالكي"
                      className="h-11 w-full rounded-xl border border-border/90 bg-white px-3.5 text-right text-xs font-bold text-text placeholder:text-muted/60 focus:border-[#1E8349] focus:outline-none"
                    />
                    <datalist id="checkout-area-list">
                      {areaOptions.map((itemArea) => (
                        <option key={itemArea} value={itemArea} />
                      ))}
                    </datalist>
                  </div>
                </div>

                {/* Detailed Address */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-address"
                    className="mb-1.5 block text-xs font-bold text-text"
                  >
                    العنوان التفصيلي
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    value={detailedAddress}
                    onChange={(e) => setDetailedAddress(e.target.value)}
                    placeholder="شارع عبد المنعم رياض، بناء رقم 14، الطابق الثالث"
                    className="h-11 w-full rounded-xl border border-border/90 bg-white px-3.5 text-right text-xs font-medium text-text placeholder:text-muted/60 focus:border-[#1E8349] focus:outline-none"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="mb-1.5 block text-xs font-bold text-text"
                  >
                    رقم الهاتف
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0933456789"
                    className="h-11 w-full rounded-xl border border-border/90 bg-white px-3.5 text-left text-xs font-bold text-text placeholder:text-muted/60 focus:border-[#1E8349] focus:outline-none"
                  />
                </div>

                {/* Preferred Delivery Time */}
                <div>
                  <label
                    htmlFor="checkout-delivery-time"
                    className="mb-1.5 block text-xs font-bold text-text"
                  >
                    وقت التوصيل المفضل
                  </label>
                  <div className="relative">
                    <select
                      id="checkout-delivery-time"
                      value={deliveryTime}
                      onChange={(e) => setDeliveryTime(e.target.value)}
                      className="h-11 w-full appearance-none rounded-xl border border-border/90 bg-white pr-3.5 pl-9 text-right text-xs font-bold text-text focus:border-[#1E8349] focus:outline-none"
                    >
                      {DELIVERY_TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                    <LuChevronDown
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method Card */}
            <div className="rounded-[24px] border border-border/80 bg-white p-5 shadow-2xs sm:p-6">
              <div className="mb-4 flex items-center gap-2">
                <LuBanknote
                  className="h-5 w-5 text-[#1E8349]"
                  aria-hidden="true"
                />
                <h2 className="font-title text-base font-bold text-text sm:text-lg">
                  طريقة الدفع
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {PAYMENT_METHODS.map((method) => {
                  const isSelected = paymentMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      aria-pressed={isSelected}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 text-right transition-all ${
                        isSelected
                          ? "border-[#1E8349] bg-[#f4fbf7] ring-1 ring-[#1E8349]/30"
                          : "border-border/80 bg-white hover:border-[#b7d9c4]"
                      }`}
                    >
                      {/* Right Side: Selection Indicator + Title & Subtitle */}
                      <div className="flex items-center gap-3">
                        {isSelected ? (
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1E8349] text-white">
                            <LuCheck className="h-3 w-3" aria-hidden="true" />
                          </span>
                        ) : (
                          <span className="h-5 w-5 shrink-0 rounded-full border border-border bg-white" />
                        )}

                        <div>
                          <p className="text-xs font-extrabold text-text">
                            {method.title}
                          </p>
                          <p className="mt-0.5 text-[11px] font-medium text-muted">
                            {method.subtitle}
                          </p>
                        </div>
                      </div>

                      {/* Left Side: Provider Badge or Tag */}
                      {method.badge ? (
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${method.badgeStyle}`}
                        >
                          {method.badge}
                        </span>
                      ) : (
                        <span className="rounded-lg bg-[#f3f6f5] px-2.5 py-1 text-[11px] font-bold text-muted">
                          {method.tag}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Left Column in RTL (4 cols): Order Summary + Environmental Impact */}
          <aside className="space-y-4 lg:sticky lg:top-6 lg:col-span-4">
            <div className="rounded-[24px] border border-border/80 bg-white p-5 shadow-2xs">
              <h2 className="font-title mb-4 text-base font-bold text-text">
                ملخص الطلب
              </h2>

              {/* Compact Cart Items */}
              <div className="space-y-3 border-b border-border/60 pb-4">
                {checkoutItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-12 w-12 shrink-0 rounded-xl border border-border/60 bg-[#f6f8f7] object-cover"
                      />
                      <div>
                        <p className="text-xs font-extrabold text-text">
                          {item.title}
                        </p>
                        <p className="text-[11px] font-medium text-muted">
                          المقاس: {item.size}
                        </p>
                        <p className="text-xs font-extrabold text-[#1E8349]">
                          {formatSyp(item.price * (item.quantity || 1))}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-2.5 border-b border-border/60 py-4 text-xs">
                <div className="flex items-center justify-between font-bold text-muted">
                  <span>مجموع المنتجات</span>
                  <span>{formatSyp(itemsSubtotal)}</span>
                </div>

                <div className="flex items-center justify-between font-bold text-muted">
                  <span>التوصيل</span>
                  <span className="font-extrabold text-[#1E8349]">
                    {shippingFee === 0 ? "مجاني" : formatSyp(shippingFee)}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex items-center justify-between font-bold text-[#1E8349]">
                    <span>الخصم</span>
                    <span>- {formatSyp(discount)}</span>
                  </div>
                )}
              </div>

              {/* Final Total */}
              <div className="my-4 flex items-center justify-between">
                <span className="text-xs font-extrabold text-text">
                  الإجمالي النهائي
                </span>
                <span className="font-title text-lg font-extrabold text-[#1E8349]">
                  {formatSyp(finalTotal)}
                </span>
              </div>

              {/* Confirm Order CTA */}
              <Button
                type="submit"
                disabled={isSubmitting || checkoutItems.length === 0}
                radius="rounded-xl"
                className="flex h-11 w-full items-center justify-center gap-2 !border-transparent !bg-[#156c3b] text-xs font-extrabold !text-white shadow-2xs transition-colors hover:!bg-[#10572f] disabled:opacity-50"
              >
                <span>
                  {isSubmitting ? "جاري تأكيد الطلب..." : "تأكيد وإتمام الطلب"}
                </span>
                <LuArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Button>

              {/* Environmental Impact Box */}
              <div className="mt-4 rounded-2xl border border-[#d6ede0] bg-[#eef8f2] p-3.5 text-center">
                <div className="mb-2.5 flex items-center justify-center gap-1.5 text-[11px] font-extrabold text-[#156336]">
                  <LuLeaf
                    className="h-3.5 w-3.5 text-[#1E8349]"
                    aria-hidden="true"
                  />
                  <span>أثرك البيئي في هذا الطلب:</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-white px-2.5 py-2 shadow-2xs">
                    <p className="font-title text-sm font-extrabold text-[#156336]">
                      {Number(waterSavedLiters).toLocaleString("en-US")}
                    </p>
                    <p className="text-[10px] font-bold text-muted">
                      لتر ماء تم توفيرها
                    </p>
                  </div>

                  <div className="rounded-xl bg-white px-2.5 py-2 shadow-2xs">
                    <p className="font-title text-sm font-extrabold text-[#156336]">
                      {carbonSavedKg}
                    </p>
                    <p className="text-[10px] font-bold text-muted">
                      كغ تخفيض الكربون
                    </p>
                  </div>
                </div>

                <p className="mt-2.5 text-[10px] font-medium text-[#2d6a46]">
                  جميع القطع معقمة بأعلى معايير الأمان الطبي للأطفال.
                </p>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
}

export default CompletePurchase;
