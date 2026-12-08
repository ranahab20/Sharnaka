import React, { useEffect, useMemo, useState } from "react";
import {
  LuCheck,
  LuPlus,
  LuSparkles,
  LuRefreshCw,
  LuShieldCheck,
  LuPiggyBank,
  LuArrowLeft,
  LuCalendarCheck,
  LuMicroscope,
  LuTruck,
  LuBanknote,
  LuSmartphone,
  LuCreditCard,
  LuWallet,
} from "react-icons/lu";
import Button from "../../components/Button";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { useChildren } from "../../hooks/use-children";

// const INITIAL_CHILDREN = [
//   {
//     id: "child-yara",
//     name: "يارا",
//     ageLabel: "6 أشهر",
//     sizeLabel: "مقاس 68-74 سم",
//     genderLabel: "إناث",
//     avatar: "https://placehold.co/96x96/f3e8e2/5c463c?text=Y",
//   },
//   {
//     id: "child-zain",
//     name: "زين",
//     ageLabel: "سنتان و3 أشهر",
//     sizeLabel: "مقاس 92-98 سم",
//     genderLabel: "ذكور",
//     avatar: "https://placehold.co/96x96/e6efe9/234b36?text=Z",
//   },
// ];

const SUBSCRIPTION_CONFIG = {
  planTitle: "باقة المستكشف الصغير",
  planSubtitle: "للأطفال 1-4 سنوات • 12 قطعة",
  planImage: "https://placehold.co/120x96/efe9df/5c5246?text=Box",
  shippingLabel: "مجاني",
  walletBalance: 25000,
  cycles: [
    {
      id: "monthly",
      title: "دفع شهري مرن",
      description: "تجديد شهري. إلغاء في أي وقت",
      price: 165750,
      unit: "ل.س / شهرياً",
      badge: null,
    },
    {
      id: "quarterly",
      title: "دفع فصلي (كل 3 أشهر)",
      description: "تغطية موسم كامل بأفضل سعر",
      price: 422660,
      unit: "ل.س / فصلياً",
      badge: "وفّر 15%",
    },
  ],
};

const PAYMENT_METHODS = [
  {
    id: "cash_on_delivery",
    title: "الدفع عند الاستلام",
    subtitle: "نقداً لمندوب التوصيل",
    icon: "cash",
  },
  {
    id: "syriatel_cash",
    title: "سيريتل كاش (Syriatel Cash)",
    subtitle: "تحويل فوري عبر التطبيق",
    icon: "syriatel",
  },
  {
    id: "mtn_cash",
    title: "إم تي إن كاش (MTN Cash)",
    subtitle: "دفع إلكتروني سريع",
    icon: "mtn",
  },
  {
    id: "bank_card",
    title: "بطاقة بنكية محلية",
    subtitle: "بنك بيمو، البركة، التجاري",
    icon: "card",
  },
];

function PaymentMethodIcon({ type }) {
  switch (type) {
    case "cash":
      return (
        <LuBanknote className="h-5 w-5 text-[#1E8349]" aria-hidden="true" />
      );
    case "syriatel":
      return (
        <LuSmartphone className="h-5 w-5 text-[#b83b3b]" aria-hidden="true" />
      );
    case "mtn":
      return <LuWallet className="h-5 w-5 text-[#c88a1e]" aria-hidden="true" />;
    case "card":
    default:
      return (
        <LuCreditCard className="h-5 w-5 text-text/75" aria-hidden="true" />
      );
  }
}

const calculateAge = (birthDate) => {
  if (!birthDate) return "العمر غير محدد";

  const birth = new Date(birthDate);
  const today = new Date();

  if (Number.isNaN(birth.getTime())) {
    return "العمر غير محدد";
  }

  let months =
    (today.getFullYear() - birth.getFullYear()) * 12 +
    today.getMonth() -
    birth.getMonth();

  if (today.getDate() < birth.getDate()) {
    months--;
  }

  if (months < 0) return "العمر غير محدد";

  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;

  if (years === 0) {
    return `${remainingMonths} أشهر`;
  }

  if (remainingMonths === 0) {
    return `${years} سنوات`;
  }

  return `${years} سنوات و ${remainingMonths} أشهر`;
};

function CompleteSub() {
  // const [step, setStep] = useState(2);
  // const [children, setChildren] = useState(INITIAL_CHILDREN);
  // const [selectedChildId, setSelectedChildId] = useState("child-zain");

  const [step, setStep] = useState(2);
  const [selectedChildId, setSelectedChildId] = useState("");

  const { data: childrenResponse, isLoading, isError, error } = useChildren();

  const children = useMemo(() => {
    const data = childrenResponse?.data;

    if (!Array.isArray(data)) return [];

    return data.map((child) => ({
      ...child,
      ageLabel: calculateAge(child.birthDate),
      sizeLabel: child.height
        ? `الطول ${child.height} سم`
        : "لم يتم تحديد الطول",
      genderLabel:
        child.gender === "female"
          ? "إناث"
          : child.gender === "male"
            ? "ذكور"
            : "",
    }));
  }, [childrenResponse]);

  // Automatically select the first child
  useEffect(() => {
    if (children.length === 0) {
      setSelectedChildId("");
      return;
    }

    const selectedExists = children.some(
      (child) => String(child.id) === String(selectedChildId),
    );

    if (!selectedExists) {
      setSelectedChildId(children[0].id);
    }
  }, [children, selectedChildId]);

  const [selectedCycleId, setSelectedCycleId] = useState("monthly");
  const [address, setAddress] = useState({
    governorate: "",
    district: "",
    streetDetails: "",
    phone: "",
    preferredTime: "",
  });
  const [paymentMethodId, setPaymentMethodId] = useState("cash_on_delivery");
  const [useWallet, setUseWallet] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [promoDiscount, setPromoDiscount] = useState(0);
  const navigate = useNavigate();

  const selectedCycle = useMemo(
    () =>
      SUBSCRIPTION_CONFIG.cycles.find((c) => c.id === selectedCycleId) ||
      SUBSCRIPTION_CONFIG.cycles[0],
    [selectedCycleId],
  );

  const walletDeduction = useWallet
    ? Math.min(SUBSCRIPTION_CONFIG.walletBalance, selectedCycle.price)
    : 0;

  const totalDue = Math.max(
    0,
    selectedCycle.price - walletDeduction - promoDiscount,
  );

  const handleApplyPromo = (e) => {
    e.preventDefault();
    // Replace with backend promo validation endpoint later
    if (!promoInput.trim()) return;
    setPromoDiscount(0);
  };

  const handleAddChildClick = () => {
    // Open add-child modal or navigate to child profile form
    navigate("/");
    console.log("Add new child");
  };

  const handleConfirmSubscription = () => {
    const selectedChild =
      children.find((child) => String(child.id) === String(selectedChildId)) ||
      null;

    if (!selectedChild) {
      alert("يرجى اختيار الطفل المستفيد.");
      return;
    }

    const subscriptionSummary = {
      selectedChild,
      selectedChildId: selectedChild.id,
      planTitle: SUBSCRIPTION_CONFIG.planTitle,
      planSubtitle: SUBSCRIPTION_CONFIG.planSubtitle,
      cycle: selectedCycle,
      selectedCycleId: selectedCycle.id,
      address,
      paymentMethodId,
      useWallet,
      walletDeduction,
      promoCode: promoInput.trim() || null,
      promoDiscount,
      totalDue,
    };

    navigate("/confirmsub", {
      state: subscriptionSummary,
    });
  };

  return (
    <section
      dir="rtl"
      aria-label="إتمام الاشتراك"
      className="bg-bg2 py-8 text-right sm:py-10"
    >
      <div className="mx-auto max-w-[1216px] space-y-6 px-4 sm:px-6 lg:px-8">
        {/* Top 3-Step Progress Bar */}
        <div className="rounded-[22px] border border-border/70 bg-card px-5 py-4 shadow-2xs sm:px-8">
          <div className="flex items-center justify-between gap-3">
            {/* Step 1 */}
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex cursor-pointer items-center gap-2.5 text-right"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e6f4ec] text-[#1E8349]">
                <LuCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="hidden sm:block">
                <p className="text-[10px] font-bold text-text">الخطوة 1</p>
                <p className="text-xs font-extrabold text-text/80">
                  اختيار الباقة
                </p>
              </div>
            </button>

            <div className="h-0.5 flex-1 rounded-full bg-primary" />

            {/* Step 2 */}
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                  step === 2 ? "bg-primary text-white" : "bg-[#e6f4ec] primary"
                }`}
              >
                2
              </span>
              <div>
                <p className="text-[10px] font-extrabold text-primary">
                  {step === 2 ? "الخطوة 2 (الحالية)" : "الخطوة 2"}
                </p>
                <p className="text-xs font-extrabold text-text sm:text-sm">
                  تفاصيل الطفل والتوصيل والدفع
                </p>
              </div>
            </div>

            <div className="h-0.5 flex-1 rounded-full bg-border/80" />

            {/* Step 3 */}
            <div className="flex items-center gap-2.5 opacity-60">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  step === 3
                    ? "bg-primary text-white"
                    : "border border-border bg-primary text-text"
                }`}
              >
                3
              </span>
              <div className="hidden sm:block">
                <p className="text-[10px] font-bold text-text">الخطوة 3</p>
                <p className="text-xs font-bold text-text">تأكيد الاشتراك</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main 2-Column Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Right Column in RTL (8 cols): Child Selection + Billing Cycle + Address + Payment */}
          <div className="space-y-6 lg:col-span-8">
            {/* Beneficiary Child Selection */}
            <div className="rounded-[24px] border border-border/70 bg-bg2 p-5 shadow-2xs sm:p-6">
              <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center justify-start gap-3 text-right">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e6f4ec] text-[#1E8349]">
                    <LuSparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-title text-base font-bold text-text sm:text-lg">
                      اختيار الطفل المستفيد
                    </h2>
                    <p className="text-xs font-medium text-text">
                      اختر الطفل لتخصيص المقاسات والألوان الموسمية المناسبة له
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  onClick={handleAddChildClick}
                  radius="rounded-full"
                  className="inline-flex h-9 items-center gap-1.5 !border-[#cce5d6] !bg-[#EDE2D0] px-3.5 text-xs font-extrabold !text-[#1E8349] hover:!bg-[#e7f5ed]"
                >
                  <LuPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>إضافة طفل جديد</span>
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {isLoading ? (
                  <p className="col-span-2 py-6 text-center text-sm text-text">
                    جاري تحميل الأطفال...
                  </p>
                ) : isError ? (
                  <div className="col-span-2 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                    {error?.response?.data?.message ||
                      "حدث خطأ أثناء تحميل بيانات الأطفال."}
                  </div>
                ) : children.length === 0 ? (
                  <div className="col-span-2 rounded-xl bg-card p-5 text-center">
                    <p className="mb-3 text-sm font-bold text-text">
                      لا يوجد أطفال مسجلون في حسابك.
                    </p>
                    <p className="text-xs text-text/70">
                      أضيفي طفلاً جديداً للمتابعة.
                    </p>
                  </div>
                ) : (
                  children.map((child) => {
                    const isSelected =
                      String(child.id) === String(selectedChildId);

                    const isFemale = child.genderLabel === "إناث";

                    return (
                      <button
                        key={child.id}
                        type="button"
                        onClick={() => setSelectedChildId(child.id)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 text-right transition-all ${
                          isSelected
                            ? "border-[#1E8349] bg-card ring-1 ring-[#1E8349]"
                            : "border-border/80 bg-white hover:border-[#1E8349]/40"
                        }`}
                      >
                        {/* Selection Indicator */}
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            isSelected
                              ? "border-[#1E8349] bg-primary text-white"
                              : "border-border bg-white"
                          }`}
                        >
                          {isSelected && <LuCheck className="h-3 w-3" />}
                        </span>

                        {/* Child Information */}
                        <div className="flex flex-1 items-center justify-end gap-3">
                          <div>
                            <p className="text-sm font-extrabold text-text">
                              {child.name}
                            </p>

                            <p className="text-[11px] font-medium text-text">
                              {child.ageLabel}
                            </p>

                            <div className="mt-2 flex flex-wrap items-center justify-end gap-1.5">
                              {child.genderLabel && (
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                    isFemale
                                      ? "bg-[#fdecea] text-[#c45b4b]"
                                      : "bg-[#e7f3ec] text-[#266444]"
                                  }`}
                                >
                                  {child.genderLabel}
                                </span>
                              )}

                              <span className="rounded-full bg-[#f3f5f4] px-2.5 py-0.5 text-[10px] font-bold text-text/80">
                                {child.sizeLabel}
                              </span>
                            </div>
                          </div>

                          {child.avatar ? (
                            <img
                              src={child.avatar}
                              alt={child.name}
                              className="h-12 w-12 shrink-0 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e6f4ec] text-lg font-extrabold text-[#1E8349]">
                              {child.name?.charAt(0)}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Plan & Billing Cycle Selection */}
            <div className="rounded-[24px] border border-border/70 bg-bg2 p-5 shadow-2xs sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="text-right">
                  <h2 className="font-title text-base font-bold text-text sm:text-lg">
                    تفاصيل الباقة والدورة المختارة
                  </h2>
                  <p className="text-xs font-medium text-text">
                    {SUBSCRIPTION_CONFIG.planTitle} (من 1 إلى 4 سنوات)
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#cce5d6] bg-[#EDE2D0] px-3 py-1 text-[11px] font-extrabold text-primary">
                  <LuCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>الأكثر طلباً للعائلات</span>
                </span>
              </div>

              {/* Perks Strip */}
              <div className="mb-5 grid grid-cols-1 gap-2.5 rounded-2xl bg-bg2 p-3 text-xs font-bold text-text/85 sm:grid-cols-3">
                <div className="flex items-center justify-center gap-2">
                  <span>تأمين بقع شامل 100%</span>
                  <LuShieldCheck
                    className="h-4 w-4 shrink-0 text-[#1E8349]"
                    aria-hidden="true"
                  />
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span>استبدال مقاسات فوري مجاني</span>
                  <LuRefreshCw
                    className="h-4 w-4 shrink-0 text-[#1E8349]"
                    aria-hidden="true"
                  />
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span>12 قطعة موسمية منسقة</span>
                  <LuSparkles
                    className="h-4 w-4 shrink-0 text-[#1E8349]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Billing Cycle Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {SUBSCRIPTION_CONFIG.cycles.map((cycle) => {
                  const isSelected = cycle.id === selectedCycle.id;

                  return (
                    <button
                      key={cycle.id}
                      type="button"
                      onClick={() => setSelectedCycleId(cycle.id)}
                      className={`relative flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 text-right transition-all ${
                        isSelected
                          ? "border-[#EDE2D0] bg-card ring-1"
                          : "border-border/80 bg-white hover:border-[#1E8349]/40"
                      }`}
                    >
                      {cycle.badge && (
                        <span className="absolute -top-2.5 left-4 rounded-full bg-[#1E8349] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                          {cycle.badge}
                        </span>
                      )}

                      <div>
                        <p className="font-title text-lg font-extrabold text-text">
                          {cycle.price.toLocaleString("en-US")}
                        </p>
                        <p className="text-[11px] font-medium text-text">
                          {cycle.unit}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-extrabold text-text sm:text-sm">
                          {cycle.title}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-text">
                          {cycle.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Delivery Address in Syria */}
            <div className="rounded-[24px] border border-border/70 bg-bg2 p-5 shadow-2xs sm:p-6">
              <div className="mb-5 flex items-center justify-start gap-3 text-right">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#fdeae4] text-[#c25934]">
                  <LuTruck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-title text-base font-bold text-text sm:text-lg">
                    عنوان التوصيل في سوريا
                  </h2>
                  <p className="text-xs font-medium text-text">
                    توصيل مجاني معقم لباب المنزل عبر فريق ما كبرت
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Row 1: Governorate & District */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="delivery-governorate"
                      className="mb-1.5 block text-right text-xs font-bold text-text/85"
                    >
                      المحافظة
                    </label>
                    <input
                      id="delivery-governorate"
                      type="text"
                      value={address.governorate}
                      onChange={(e) =>
                        setAddress((prev) => ({
                          ...prev,
                          governorate: e.target.value,
                        }))
                      }
                      placeholder="دمشق"
                      className="h-11 w-full rounded-xl border border-border/70 bg-card px-4 text-right text-xs font-semibold text-text placeholder:text-text /80 focus:border-[#1E8349] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="delivery-district"
                      className="mb-1.5 block text-right text-xs font-bold text-text/85"
                    >
                      الحي / المنطقة
                    </label>
                    <input
                      id="delivery-district"
                      type="text"
                      value={address.district}
                      onChange={(e) =>
                        setAddress((prev) => ({
                          ...prev,
                          district: e.target.value,
                        }))
                      }
                      placeholder="المالكي"
                      className="h-11 w-full rounded-xl border border-border/70 bg-card px-4 text-right text-xs font-semibold text-text placeholder:text-text/80 focus:border-[#1E8349] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Row 2: Detailed Address */}
                <div>
                  <label
                    htmlFor="delivery-details"
                    className="mb-1.5 block text-right text-xs font-bold text-text/85"
                  >
                    العنوان التفصيلي
                  </label>
                  <input
                    id="delivery-details"
                    type="text"
                    value={address.streetDetails}
                    onChange={(e) =>
                      setAddress((prev) => ({
                        ...prev,
                        streetDetails: e.target.value,
                      }))
                    }
                    placeholder="شارع عبد المنعم رياض، بناء رقم 14، الطابق الثالث"
                    className="h-11 w-full rounded-xl border border-border/70 bg-card px-4 text-right text-xs font-semibold text-text placeholder:text-text/80 focus:border-[#1E8349] focus:bg-white focus:outline-none"
                  />
                </div>

                {/* Row 3: Mobile Number & Preferred Delivery Time */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="delivery-phone"
                      className="mb-1.5 block text-right text-xs font-bold text-text/85"
                    >
                      رقم الموبايل للتواصل مع المندوب
                    </label>
                    <input
                      id="delivery-phone"
                      type="tel"
                      dir="ltr"
                      value={address.phone}
                      onChange={(e) =>
                        setAddress((prev) => ({
                          ...prev,
                          phone: e.target.value,
                        }))
                      }
                      placeholder="0933 456 789"
                      className="h-11 w-full rounded-xl border border-border/70 bg-card px-4 text-left text-xs font-semibold text-text placeholder:text-text/80 focus:border-[#1E8349] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="delivery-time"
                      className="mb-1.5 block text-right text-xs font-bold text-text/85"
                    >
                      وقت التوصيل المفضل
                    </label>
                    <input
                      id="delivery-time"
                      type="text"
                      value={address.preferredTime}
                      onChange={(e) =>
                        setAddress((prev) => ({
                          ...prev,
                          preferredTime: e.target.value,
                        }))
                      }
                      placeholder="مساءً (4:00 م - 8:00 م)"
                      className="h-11 w-full rounded-xl border border-border/70 bg-card px-4 text-right text-xs font-semibold text-text placeholder:text-text/80 focus:border-[#1E8349] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="rounded-[24px] border border-border/70 bg-card p-5 shadow-2xs sm:p-6">
              <div className="mb-5 flex items-center justify-start gap-3 text-right">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card text-primary">
                  <LuBanknote className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-title text-base font-bold text-text sm:text-lg">
                    طريقة الدفع
                  </h2>
                  <p className="text-xs font-medium text-text">
                    خيارات دفع آمنة ومعتمدة تناسبكم
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {PAYMENT_METHODS.map((method) => {
                  const isSelected = paymentMethodId === method.id;

                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethodId(method.id)}
                      className={`flex w-full cursor-pointer items-center justify-start gap-3.5 rounded-2xl border p-4 text-right transition-all ${
                        isSelected
                          ? "border-[#1E8349] bg-[#EDE2D0] ring-1 "
                          : "border-border/70 bg-[#f7faf8] hover:border-[#1E8349]/40 hover:bg-white"
                      }`}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-white">
                        <PaymentMethodIcon type={method.icon} />
                      </span>

                      <div className="flex-1 text-right">
                        <p className="text-xs font-extrabold text-text sm:text-sm">
                          {method.title}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-muted">
                          {method.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sticky Summary Sidebar */}
          <aside className="rounded-[24px] border border-border/70 bg-card p-5 shadow-2xs sm:p-6 lg:sticky lg:top-6 lg:col-span-4">
            <h2 className="font-title mb-4 text-base font-bold text-text">
              ملخص الاشتراك
            </h2>

            {/* Selected Plan Mini Card */}
            <div className="mb-5 flex items-center justify-start gap-3 rounded-2xl bg-[#f4f8f6] p-3">
              <img
                src={SUBSCRIPTION_CONFIG.planImage}
                alt={SUBSCRIPTION_CONFIG.planTitle}
                className="h-12 w-14 shrink-0 rounded-xl object-cover"
              />
              <div className="text-right">
                <p className="text-xs font-extrabold text-text sm:text-sm">
                  {SUBSCRIPTION_CONFIG.planTitle}
                </p>
                <p className="text-[11px] font-medium text-text">
                  {SUBSCRIPTION_CONFIG.planSubtitle}
                </p>
              </div>
            </div>

            {/* Line Items */}
            <div className="space-y-3 border-b border-border/70 pb-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-text">
                  {selectedCycle.price.toLocaleString("en-US")} ل.س
                </span>
                <span className="font-medium text-text">
                  قيمة الباقة (
                  {selectedCycle.id === "monthly" ? "شهري" : "فصلي"})
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-extrabold text-[#1E8349]">
                  {SUBSCRIPTION_CONFIG.shippingLabel}
                </span>
                <span className="font-medium text-text">
                  التوصيل والتعقيم المخبري
                </span>
              </div>

              {walletDeduction > 0 && (
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#1E8349]">
                    -{walletDeduction.toLocaleString("en-US")} ل.س
                  </span>
                  <span className="font-medium text-text">رصيد المحفظة</span>
                </div>
              )}
            </div>

            {/* Wallet & Promo Box */}
            <div className="my-4 space-y-3 rounded-2xl bg-card p-3.5">
              <label className="flex cursor-pointer items-center justify-between gap-2 text-right">
                <input
                  type="checkbox"
                  checked={useWallet}
                  onChange={(e) => setUseWallet(e.target.checked)}
                  className="h-4 w-4 rounded border-border accent-[#1E8349]"
                />
                <div className="flex flex-1 items-center justify-start gap-2">
                  <div>
                    <p className="text-xs font-extrabold text-text">
                      استخدام رصيد المحفظة
                    </p>
                    <p className="text-[11px] font-bold text-primary">
                      {SUBSCRIPTION_CONFIG.walletBalance.toLocaleString(
                        "en-US",
                      )}{" "}
                      ل.س متاح
                    </p>
                  </div>
                  <LuPiggyBank
                    className="h-4 w-4 shrink-0 text-[#1E8349]"
                    aria-hidden="true"
                  />
                </div>
              </label>

              <form
                onSubmit={handleApplyPromo}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="أدخل كود الخصم..."
                  className="h-9 w-full rounded-xl border border-border/80 bg-white px-3 text-right text-xs text-text placeholder:text-text focus:border-[#1E8349] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-9 shrink-0 cursor-pointer rounded-xl border border-border/80 bg-white px-3 text-xs font-bold text-text/80 transition-colors hover:bg-surface"
                >
                  تطبيق
                </button>
              </form>
            </div>

            {/* Total Due */}
            <div className="mb-5 flex items-baseline justify-between pt-1">
              <span className="font-title text-2xl font-extrabold text-primary">
                {totalDue.toLocaleString("en-US")} ل.س
              </span>
              <span className="text-xs font-extrabold text-text">
                الإجمالي المستحق
              </span>
            </div>

            {/* Primary CTA */}
            <Button
              type="button"
              onClick={handleConfirmSubscription}
              radius="rounded-full"
              className="flex h-12 w-full items-center justify-center gap-2 !border-transparent !bg-primary px-5 text-sm font-extrabold !text-white shadow-xs transition-colors hover:!bg-[#186b3b]"
            >
              <span>تأكيد وإتمام الاشتراك</span>
              <LuArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Button>

            {/* Footer Guarantees */}
            <div className="mt-4 space-y-2 text-[11px] font-medium text-text ">
              <div className="flex items-center justify-start gap-2">
                <LuCalendarCheck
                  className="h-3.5 w-3.5 shrink-0 text-[#1E8349]"
                  aria-hidden="true"
                />
                <span>إلغاء مرن أو إيقاف مؤقت في أي وقت</span>
              </div>
              <div className="flex items-center justify-start gap-2">
                <LuMicroscope
                  className="h-3.5 w-3.5 shrink-0 text-[#1E8349]"
                  aria-hidden="true"
                />
                <span>تعقيم مخبري 100% وفحص جودة لكل قطعة</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default CompleteSub;
