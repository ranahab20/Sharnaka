import React from "react";
import { useNavigate } from "react-router-dom";
import { LuCircleCheck, LuSparkles } from "react-icons/lu";
import { getToken } from "../../../utils/token-storage";
import SectionHeading from "../../../components/SectionHeading";
import Button from "../../../components/Button";

import busIcon from "../../../assets/bus.png";
import icon4Svg from "../../../assets/icon4.svg";
import replaceIcon from "../../../assets/replace.png";
import fileIcon from "../../../assets/file.png";

import { useSubscriptionPlans } from "../../../hooks/use-subscription";

const TRUST_STRIP_ITEMS = [
  {
    id: "shipping",
    text: "شحن واسترجاع مجاني 100%",
    iconSrc: busIcon,
  },
  {
    id: "sterilization",
    text: "تعقيم هيبوالرجينيك 7 مراحل",
    iconSrc: icon4Svg,
  },
  {
    id: "swap",
    text: "استبدال مقاس فوري بضغطة زر",
    iconSrc: replaceIcon,
  },
  {
    id: "insurance",
    text: "تأمين كامل للبقع العادية",
    iconSrc: fileIcon,
  },
];

function SubscriptionsSection({ onSelectPlan, className = "" }) {
  const navigate = useNavigate();

  const {
    data: plansResponse,
    isLoading,
    isError,
    error,
  } = useSubscriptionPlans();

  // The API returns { success, message, data: [...] }
  const plans = plansResponse?.data ?? [];

  // Check authentication before choosing a plan
  const handleChoosePlan = (plan) => {
    const token = getToken();

    // If the user is not logged in, redirect to Login
    if (!token) {
      navigate("/login", {
        state: {
          from: "/completesub",
          planId: plan.id,
        },
      });

      return;
    }

    // User is logged in
    const selectionPayload = {
      plan,
      planId: plan.id,
      billingCycle: "monthly",
      price: Number(plan.monthlyPrice),
    };

    onSelectPlan?.(selectionPayload);

    navigate("/completesub", {
      state: {
        planId: plan.id,
      },
    });
  };

  return (
    <section
      dir="rtl"
      aria-label="باقات الاشتراك"
      className={`bg-bg2 py-12 text-right sm:py-16 ${className}`}
    >
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        {/* Top Eyebrow Pill */}
        <div className="mb-4 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#d6e8de] bg-card px-4 py-1.5 text-[11px] font-bold text-text shadow-2xs">
            <span>نظام الاشتراك الذكي للملابس الدائرية</span>
            <span className="text-muted">•</span>
            <span className="text-text/80">سورية • دمشق وباقي المحافظات</span>
          </span>
        </div>

        {/* Section Heading */}
        <SectionHeading
          title={
            <>
              خزانة متجددة تواكب نمو طفلك بدون
              <br />
              هدر أو تكديس
            </>
          }
          subtitle="اختاري الباقة الأنسب لعمر واحتياجات طفلك: ملابس قطنية فاخرة معقمة طبياً تصلك حتى باب بيتك، واستبدال فوري للمقاس بمجرد أن يكبر طفلك مع شحن مجاني مرن لكافة المحافظات السورية."
          align="center"
          className="mx-auto mb-7 max-w-2xl"
        />

        {/* Trust Strip */}
        <div className="mb-10 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {TRUST_STRIP_ITEMS.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-center gap-2 rounded-xl border border-border/70 bg-card px-3 py-2.5 text-center shadow-2xs"
            >
              <img
                src={item.iconSrc}
                alt=""
                aria-hidden="true"
                className="h-4 w-4 shrink-0 object-contain"
              />
              <span className="text-[11px] font-bold text-text/85">
                {item.text}
              </span>
            </div>
          ))}
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="py-12 text-center text-sm font-bold text-text">
            جاري تحميل الباقات...
          </div>
        )}

        {/* Error */}
        {isError && (
          <div className="rounded-xl bg-red-50 p-4 text-center text-sm font-bold text-red-600">
            {error?.response?.data?.message || "حدث خطأ أثناء تحميل الباقات."}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !isError && plans.length === 0 && (
          <div className="py-12 text-center text-sm font-bold text-text">
            لا توجد باقات متاحة حالياً.
          </div>
        )}

        {/* Pricing Cards */}
        {!isLoading && !isError && plans.length > 0 && (
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
            {plans.map((plan) => {
              const formattedPrice = Number(plan.monthlyPrice).toLocaleString(
                "en-US",
              );

              return (
                <article
                  key={plan.id}
                  className="flex flex-col justify-between rounded-[26px] border border-border/80 bg-[#F3C2A763] p-6 shadow-2xs sm:p-7"
                >
                  <div>
                    {/* Plan Icon */}
                    <div className="mb-4 flex items-center justify-start gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eef8f2]">
                        <LuSparkles className="h-4 w-4 text-[#1E8349]" />
                      </span>

                      <span className="rounded-full bg-card px-3 py-1 text-[11px] font-bold text-muted">
                        باقة اشتراك شهرية
                      </span>
                    </div>

                    {/* Plan Name */}
                    <h3 className="mb-2 font-title text-xl font-bold text-text">
                      {plan.name}
                    </h3>

                    <p className="mb-5 text-xs leading-relaxed font-medium text-text">
                      باقة ملابس مختارة بعناية لتواكب نمو طفلك.
                    </p>

                    {/* Price */}
                    <div className="mb-5 flex items-baseline justify-end gap-2 border-b border-border/70 pb-5">
                      <span className="text-xs font-bold text-text">
                        ل.س / شهرياً
                      </span>

                      <span className="font-title text-3xl font-bold text-text">
                        {formattedPrice}
                      </span>
                    </div>

                    {/* Features */}
                    <ul className="mb-7 space-y-3">
                      <li className="flex items-center justify-end gap-2.5 text-xs font-bold text-text">
                        <span>{plan.itemsCount} قطع ملابس في الباقة</span>

                        <LuCircleCheck className="h-4 w-4 shrink-0 text-[#1E8349]" />
                      </li>

                      <li className="flex items-center justify-end gap-2.5 text-xs font-bold text-text">
                        <span>اشتراك شهري</span>

                        <LuCircleCheck className="h-4 w-4 shrink-0 text-[#1E8349]" />
                      </li>
                    </ul>
                  </div>

                  {/* Choose Plan */}
                  <Button
                    type="button"
                    onClick={() => handleChoosePlan(plan)}
                    radius="rounded-xl"
                    className="flex h-11 w-full items-center justify-center !border-border/90 !bg-card !text-text text-xs font-extrabold hover:!bg-[#eaf2ed]"
                  >
                    اختيار هذه الباقة
                  </Button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default SubscriptionsSection;
