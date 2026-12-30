import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  LuCheck,
  LuPlus,
  LuSparkles,
  LuShieldCheck,
  LuArrowLeft,
  LuTruck,
  LuBanknote,
  LuWallet,
  LuPackage,
  LuBaby,
  LuCalendarCheck,
  LuMicroscope,
} from "react-icons/lu";

import Button from "../../components/Button";
import { useChildren } from "../../hooks/use-children";
import { useSubscriptionPlans } from "../../hooks/use-subscription";
import { useAddSubscriptionToCart } from "../../hooks/use-subscriptions";

const PAYMENT_METHODS = [
  {
    id: "cash_on_delivery",
    title: "الدفع عند الاستلام",
    subtitle: "نقداً عند وصول الطلب ",
    Icon: LuBanknote,
  },
  {
    id: "wallet",
    title: "محفظة شرنقة",
    Icon: LuWallet,
  },
];

const formatPrice = (value) =>
  `${Number(value || 0).toLocaleString("en-US")} ل.س`;

function calculateAge(birthDate) {
  if (!birthDate) return "العمر غير محدد";

  const birth = new Date(birthDate);

  if (Number.isNaN(birth.getTime())) {
    return "العمر غير محدد";
  }

  const today = new Date();

  let months =
    (today.getFullYear() - birth.getFullYear()) * 12 +
    today.getMonth() -
    birth.getMonth();

  if (today.getDate() < birth.getDate()) {
    months -= 1;
  }

  if (months < 0) return "العمر غير محدد";

  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;

  if (years === 0) return `${remainingMonths} أشهر`;
  if (remainingMonths === 0) return `${years} سنوات`;

  return `${years} سنوات و ${remainingMonths} أشهر`;
}

function CompleteSub() {
  const navigate = useNavigate();
  const location = useLocation();

  // Receive the selected plan ID from the previous page.
  const incomingPlanId = location.state?.planId ?? location.state?.plan?.id;

  // Fetch subscription plans.
  const {
    data: plansResponse,
    isLoading: plansLoading,
    isError: plansError,
  } = useSubscriptionPlans();

  // Fetch children.
  const {
    data: childrenResponse,
    isLoading: childrenLoading,
    isError: childrenError,
    error: childrenFetchError,
  } = useChildren();

  // Add subscription to backend cart.
  const {
    mutate: addSubscription,
    isPending,
    error: addError,
  } = useAddSubscriptionToCart();

  // GET /catalog/plans returns { success, data: [...] }
  const plans = Array.isArray(plansResponse?.data) ? plansResponse.data : [];

  const selectedPlan = plans.find(
    (plan) => String(plan.id) === String(incomingPlanId) && plan.isActive,
  );

  const planPrice = Number(selectedPlan?.monthlyPrice ?? 0);

  const children = useMemo(() => {
    const data = Array.isArray(childrenResponse?.data)
      ? childrenResponse.data
      : [];

    return data.map((child) => ({
      ...child,
      ageLabel: calculateAge(child.birthDate),
      sizeLabel:
        child.height != null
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

  const [selectedChildId, setSelectedChildId] = useState("");

  const [address, setAddress] = useState({
    governorate: "",
    district: "",
    streetDetails: "",
    phone: "",
    preferredTime: "",
  });

  const [paymentMethodId, setPaymentMethodId] = useState("cash_on_delivery");

  const [formError, setFormError] = useState("");

  // Automatically select the first child.
  useEffect(() => {
    if (!children.length) {
      setSelectedChildId("");
      return;
    }

    const selectedExists = children.some(
      (child) => String(child.id) === String(selectedChildId),
    );

    if (!selectedExists) {
      setSelectedChildId(String(children[0].id));
    }
  }, [children, selectedChildId]);

  const updateAddress = (key, value) => {
    setAddress((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleConfirmSubscription = () => {
    setFormError("");

    if (!selectedPlan) {
      setFormError("يرجى العودة واختيار باقة اشتراك متاحة.");
      return;
    }

    const selectedChild = children.find(
      (child) => String(child.id) === String(selectedChildId),
    );

    if (!selectedChild) {
      setFormError("يرجى اختيار الطفل المستفيد.");
      return;
    }

    if (
      !address.governorate.trim() ||
      !address.district.trim() ||
      !address.streetDetails.trim() ||
      !address.phone.trim()
    ) {
      setFormError("يرجى تعبئة المحافظة والمنطقة والعنوان ورقم الهاتف.");
      return;
    }

    if (!Number.isFinite(planPrice) || planPrice < 0) {
      setFormError("سعر الباقة غير صالح.");
      return;
    }

    addSubscription(
      {
        planId: Number(selectedPlan.id),
        childId: Number(selectedChild.id),
      },
      {
        onSuccess: (response) => {
          if (response?.success !== true) {
            setFormError(
              response?.message || "تعذرت إضافة الاشتراك إلى السلة.",
            );
            return;
          }

          navigate("/confirmsub", {
            state: {
              selectedPlan,
              selectedChild,
              address,
              paymentMethodId,
              totalDue: planPrice,
              cart: response.data,
              isDemo: true,
            },
          });
        },

        onError: (error) => {
          setFormError(
            error?.response?.data?.message ||
              "حدث خطأ أثناء إضافة الاشتراك إلى السلة.",
          );
        },
      },
    );
  };

  return (
    <section
      dir="rtl"
      aria-label="إتمام الاشتراك"
      className="bg-bg2 py-8 text-right sm:py-10"
    >
      <div className="mx-auto max-w-[1216px] space-y-6 px-4 sm:px-6 lg:px-8">
        {/* Progress Steps */}
        <div className="rounded-[22px] border border-border/70 bg-card px-5 py-4 shadow-2xs sm:px-8">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate("/subscriptions")}
              className="flex cursor-pointer items-center gap-2.5 text-right"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e6f4ec] text-[#1E8349]">
                <LuCheck className="h-4 w-4" />
              </span>

              <div className="hidden sm:block">
                <p className="text-[10px] font-bold text-text">الخطوة 1</p>
                <p className="text-xs font-extrabold text-text/80">
                  اختيار الباقة
                </p>
              </div>
            </button>

            <div className="h-0.5 flex-1 rounded-full bg-primary" />

            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-extrabold text-white">
                2
              </span>

              <div>
                <p className="text-[10px] font-extrabold text-primary">
                  الخطوة 2 (الحالية)
                </p>
                <p className="text-xs font-extrabold text-text sm:text-sm">
                  تفاصيل الطفل والتوصيل والدفع
                </p>
              </div>
            </div>

            <div className="h-0.5 flex-1 rounded-full bg-border/80" />

            <div className="flex items-center gap-2.5 opacity-60">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-xs font-bold text-text">
                3
              </span>

              <div className="hidden sm:block">
                <p className="text-[10px] font-bold text-text">الخطوة 3</p>
                <p className="text-xs font-bold text-text">تأكيد الاشتراك</p>
              </div>
            </div>
          </div>
        </div>

        {/* Loading and Error States */}
        {plansLoading && (
          <div className="rounded-2xl bg-card p-5 text-sm text-text">
            جاري تحميل بيانات الباقة...
          </div>
        )}

        {plansError && (
          <div className="rounded-2xl bg-red-50 p-5 text-sm text-red-600">
            حدث خطأ أثناء تحميل باقات الاشتراك.
          </div>
        )}

        {!plansLoading && !plansError && !selectedPlan && (
          <div className="rounded-2xl bg-amber-50 p-5 text-sm text-amber-700">
            لم يتم العثور على الباقة المختارة. يرجى العودة إلى صفحة الاشتراكات
            واختيار باقة متاحة.
          </div>
        )}

        {/* Main Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-8">
            {/* Child Selection */}
            <div className="rounded-[24px] border border-border/70 bg-bg2 p-5 shadow-2xs sm:p-6">
              <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e6f4ec] text-[#1E8349]">
                    <LuBaby className="h-4 w-4" />
                  </span>

                  <div>
                    <h2 className="font-title text-base font-bold text-text sm:text-lg">
                      اختيار الطفل المستفيد
                    </h2>
                    <p className="text-xs font-medium text-text">
                      اختر الطفل لتخصيص المقاسات المناسبة له
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={() => navigate("/addchild")}
                  radius="rounded-full"
                  className="inline-flex h-9 items-center gap-1.5 !border-[#cce5d6] !bg-[#EDE2D0] px-3.5 text-xs font-extrabold !text-[#1E8349]"
                >
                  <LuPlus className="h-3.5 w-3.5" />
                  <span>إضافة طفل جديد</span>
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {childrenLoading ? (
                  <p className="col-span-2 py-6 text-center text-sm text-text">
                    جاري تحميل الأطفال...
                  </p>
                ) : childrenError ? (
                  <div className="col-span-2 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                    {childrenFetchError?.response?.data?.message ||
                      "حدث خطأ أثناء تحميل بيانات الأطفال."}
                  </div>
                ) : children.length === 0 ? (
                  <div className="col-span-2 rounded-xl bg-card p-5 text-center">
                    <p className="text-sm font-bold text-text">
                      لا يوجد أطفال مسجلون في حسابك.
                    </p>
                    <p className="mt-2 text-xs text-text/70">
                      أضيفي طفلاً جديداً للمتابعة.
                    </p>
                  </div>
                ) : (
                  children.map((child) => {
                    const isSelected =
                      String(child.id) === String(selectedChildId);

                    return (
                      <button
                        key={child.id}
                        type="button"
                        onClick={() => setSelectedChildId(String(child.id))}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 text-right transition-all ${
                          isSelected
                            ? "border-[#1E8349] bg-card ring-1 ring-[#1E8349]"
                            : "border-border/80 bg-white hover:border-[#1E8349]/40"
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            isSelected
                              ? "border-[#1E8349] bg-primary text-white"
                              : "border-border bg-white"
                          }`}
                        >
                          {isSelected && <LuCheck className="h-3 w-3" />}
                        </span>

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
                                <span className="rounded-full bg-[#e7f3ec] px-2.5 py-0.5 text-[10px] font-bold text-[#266444]">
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
                              className="h-12 w-12 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e6f4ec] text-lg font-extrabold text-[#1E8349]">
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

            {/* Plan Details */}
            <div className="rounded-[24px] border border-border/70 bg-bg2 p-5 shadow-2xs sm:p-6">
              <div className="mb-5">
                <h2 className="font-title text-base  text-text sm:text-lg">
                  تفاصيل الباقة والدورة المختارة
                </h2>

                <h2 className="mt-1 text-xl font-bold text-text">
                  {selectedPlan?.name || "جاري تحديد الباقة"}
                </h2>
              </div>

              <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl bg-card p-4 text-xs font-bold text-text/85 sm:grid-cols-3">
                <div className="flex items-center justify-center gap-2">
                  <LuShieldCheck className="h-4 w-4 text-[#1E8349]" />
                  <span>تعقيم وفحص جودة</span>
                </div>

                <div className="flex items-center justify-center gap-2">
                  <LuPackage className="h-4 w-4 text-[#1E8349]" />
                  <span>{selectedPlan?.itemsCount ?? 0} قطع ملابس</span>
                </div>

                <div className="flex items-center justify-center gap-2">
                  <LuSparkles className="h-4 w-4 text-[#1E8349]" />
                  <span>باقة مخصصة لطفلك</span>
                </div>
              </div>

              <div className="rounded-2xl border border-[#1E8349] bg-card p-5 ring-1 ring-[#1E8349]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-title text-sm font-extrabold text-text">
                      دفع شهري
                    </p>

                    <p className="mt-1 text-xs text-text/70">
                      السعر الشهري المعتمد من الباقة
                    </p>
                  </div>

                  <div className="text-left">
                    <p className="font-title text-xl font-extrabold text-primary">
                      {formatPrice(planPrice)}
                    </p>

                    <p className="text-xs text-text/70">شهرياً</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Delivery Address */}
            <div className="rounded-[24px] border border-border/70 bg-bg2 p-5 shadow-2xs sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fdeae4] text-[#c25934]">
                  <LuTruck className="h-4 w-4" />
                </span>

                <div>
                  <h2 className="font-title text-base font-bold text-text sm:text-lg">
                    عنوان التوصيل في سوريا
                  </h2>

                  <p className="text-xs font-medium text-text">
                    أدخل بيانات التوصيل لإظهارها في ملخص الطلب
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="delivery-governorate"
                      className="mb-1.5 block text-xs font-bold text-text"
                    >
                      المحافظة
                    </label>

                    <input
                      id="delivery-governorate"
                      type="text"
                      value={address.governorate}
                      onChange={(e) =>
                        updateAddress("governorate", e.target.value)
                      }
                      placeholder="حلب"
                      className="h-11 w-full rounded-xl border border-border/70 bg-card px-4 text-right text-xs text-text focus:border-[#1E8349] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="delivery-district"
                      className="mb-1.5 block text-xs font-bold text-text"
                    >
                      الحي / المنطقة
                    </label>

                    <input
                      id="delivery-district"
                      type="text"
                      value={address.district}
                      onChange={(e) =>
                        updateAddress("district", e.target.value)
                      }
                      placeholder="الفرقان"
                      className="h-11 w-full rounded-xl border border-border/70 bg-card px-4 text-right text-xs text-text focus:border-[#1E8349] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="delivery-details"
                    className="mb-1.5 block text-xs font-bold text-text"
                  >
                    العنوان التفصيلي
                  </label>

                  <input
                    id="delivery-details"
                    type="text"
                    value={address.streetDetails}
                    onChange={(e) =>
                      updateAddress("streetDetails", e.target.value)
                    }
                    placeholder="الشارع، البناء، الطابق"
                    className="h-11 w-full rounded-xl border border-border/70 bg-card px-4 text-right text-xs text-text focus:border-[#1E8349] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="delivery-phone"
                      className="mb-1.5 block text-xs font-bold text-text"
                    >
                      رقم الموبايل
                    </label>

                    <input
                      id="delivery-phone"
                      type="tel"
                      dir="ltr"
                      value={address.phone}
                      onChange={(e) => updateAddress("phone", e.target.value)}
                      placeholder="0933 456 789"
                      className="h-11 w-full rounded-xl border border-border/70 bg-card px-4 text-left text-xs text-text focus:border-[#1E8349] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="delivery-time"
                      className="mb-1.5 block text-xs font-bold text-text"
                    >
                      وقت التوصيل المفضل
                    </label>

                    <input
                      id="delivery-time"
                      type="text"
                      value={address.preferredTime}
                      onChange={(e) =>
                        updateAddress("preferredTime", e.target.value)
                      }
                      placeholder="مساءً (4:00 - 8:00)"
                      className="h-11 w-full rounded-xl border border-border/70 bg-card px-4 text-right text-xs text-text focus:border-[#1E8349] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="rounded-[24px] border border-border/70 bg-card p-5 shadow-2xs sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e6f4ec] text-primary">
                  <LuBanknote className="h-4 w-4" />
                </span>

                <div>
                  <h2 className="font-title text-base font-bold text-text sm:text-lg">
                    طريقة الدفع
                  </h2>

                  
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {PAYMENT_METHODS.map((method) => {
                  const isSelected = paymentMethodId === method.id;

                  const Icon = method.Icon;

                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethodId(method.id)}
                      className={`flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border p-4 text-right transition-all ${
                        isSelected
                          ? "border-[#1E8349] bg-[#EDE2D0] ring-1"
                          : "border-border/70 bg-[#f7faf8] hover:border-[#1E8349]/40"
                      }`}
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/60 bg-white">
                        <Icon className="h-5 w-5 text-[#1E8349]" />
                      </span>

                      <div>
                        <p className="text-xs font-extrabold text-text sm:text-sm">
                          {method.title}
                        </p>

                        <p className="mt-1 text-[11px] text-text/70">
                          {method.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Subscription Summary */}
          <aside className="rounded-[24px] border border-border/70 bg-card p-5 shadow-2xs sm:p-6 lg:sticky lg:top-6 lg:col-span-4">
            <h2 className="font-title mb-4 text-base font-bold text-text">
              ملخص الاشتراك
            </h2>

            <div className="mb-5 flex items-center gap-3 rounded-2xl bg-[#f4f8f6] p-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e6f4ec] text-primary">
                <LuPackage className="h-6 w-6" />
              </span>

              <div>
                <p className="text-sm font-extrabold text-text">
                  {selectedPlan?.name || "لم يتم اختيار باقة"}
                </p>

                <p className="mt-1 text-[11px] text-text/70">
                  {selectedPlan?.itemsCount ?? 0} قطع ملابس
                </p>
              </div>
            </div>

            <div className="space-y-4 border-b border-border/70 pb-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-text">
                  {formatPrice(planPrice)}
                </span>

                <span className="font-medium text-text">
                  قيمة الباقة الشهرية
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-extrabold text-[#1E8349]">
                  مجاني 
                </span>

                <span className="font-medium text-text">التوصيل</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-extrabold text-text">
                  {children.find(
                    (child) => String(child.id) === String(selectedChildId),
                  )?.name || "غير محدد"}
                </span>

                <span className="font-medium text-text">الطفل المستفيد</span>
              </div>
            </div>

            <div className="my-5 rounded-2xl bg-[#f4f8f6] p-4">
              <div className="flex items-center gap-2">
                <LuWallet className="h-4 w-4 text-primary" />

                <p className="text-xs font-bold text-text">طريقة الدفع</p>
              </div>

              <p className="mt-2 text-xs text-text/70">
                {
                  PAYMENT_METHODS.find(
                    (method) => method.id === paymentMethodId,
                  )?.title
                }
              </p>

              
            </div>

            <div className="mb-5 flex items-baseline justify-between">
              <span className="font-title text-2xl font-extrabold text-primary">
                {formatPrice(planPrice)}
              </span>

              <span className="text-xs font-extrabold text-text">
                الإجمالي الشهري
              </span>
            </div>

            {(formError || addError) && (
              <div
                role="alert"
                className="mb-4 rounded-xl bg-red-50 p-3 text-xs font-bold text-red-600"
              >
                {formError ||
                  addError?.response?.data?.message ||
                  "حدث خطأ أثناء إضافة الاشتراك."}
              </div>
            )}

            <Button
              type="button"
              onClick={handleConfirmSubscription}
              disabled={
                isPending ||
                plansLoading ||
                childrenLoading ||
                !selectedPlan ||
                !selectedChildId
              }
              radius="rounded-full"
              className="flex h-12 w-full items-center justify-center gap-2 !border-transparent !bg-primary px-5 text-sm font-extrabold !text-white shadow-xs hover:!bg-[#186b3b] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>
                {isPending ? "جاري إضافة الاشتراك..." : "تأكيد وإتمام الاشتراك"}
              </span>

              {!isPending && <LuArrowLeft className="h-4 w-4" />}
            </Button>

            <p className="mt-3 text-center text-[11px] text-text/60">
              سيتم حفظ الاشتراك في السلة دون تحصيل دفعة.
            </p>

            <div className="mt-5 space-y-3 border-t border-border/70 pt-4 text-[11px] font-medium text-text">
              <div className="flex items-center gap-2">
                <LuCalendarCheck className="h-4 w-4 text-[#1E8349]" />
                <span>اشتراك شهري</span>
              </div>

              <div className="flex items-center gap-2">
                <LuMicroscope className="h-4 w-4 text-[#1E8349]" />
                <span>تعقيم وفحص جودة لكل قطعة</span>
              </div>

              
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default CompleteSub;
