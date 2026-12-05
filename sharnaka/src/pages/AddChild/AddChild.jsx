import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAddChild } from "../../hooks/use-children";

import {
  LuSmile,
  LuCalendar,
  LuIdCard,
  LuUser,
  LuUserCheck,
  LuShieldCheck,
  LuSparkles,
  LuHeart,
  LuHeadphones,
  LuArrowLeft,
  LuArrowRight,
  LuCheck,
} from "react-icons/lu";
import SectionHeading from "../../components/SectionHeading";
import Button from "../../components/Button";

const SHOE_SIZES = ["EU 21", "EU 22", "EU 23", "EU 24", "EU 25"];

const PREFERRED_STYLES = [
  { id: "daily_comfort", label: "ملابس يومية مريحة" },
  { id: "occasions", label: "أطقم المناسبات" },
  { id: "organic_cotton", label: "ملابس قطنية عضوية" },
];

function formatAgeFromDate(dateString) {
  if (!dateString) return "سنتان و3 أشهر";
  const birthDate = new Date(dateString);
  if (Number.isNaN(birthDate.getTime())) return "سنتان و3 أشهر";

  const now = new Date();
  let years = now.getFullYear() - birthDate.getFullYear();
  let months = now.getMonth() - birthDate.getMonth();

  if (now.getDate() < birthDate.getDate()) {
    months -= 1;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  if (years < 0) return "حديث الولادة";
  if (years === 0) return `${Math.max(1, months)} أشهر`;
  if (months === 0) return years === 1 ? "سنة واحدة" : `${years} سنوات`;

  const yearPart =
    years === 1 ? "سنة" : years === 2 ? "سنتان" : `${years} سنوات`;
  const monthPart = months === 1 ? "شهر" : `${months} أشهر`;
  return `${yearPart} و${monthPart}`;
}

function getRecommendedSizeAndPlan(heightCm, ageString) {
  const h = Number(heightCm) || 92;

  if (h < 75) {
    return {
      sizeRange: "68-74 (6-12 شهراً)",
      planTitle: "باقة المواليد",
      planDescription:
        "12 قطعة موسمية مختارة بعناية فائقة ومعقمة بطرق صديقة للبيئة.",
    };
  }
  if (h < 87) {
    return {
      sizeRange: "80-86 (1-2 سنة)",
      planTitle: "باقة المستكشف الصغير",
      planDescription:
        "12 قطعة موسمية مختارة بعناية فائقة ومعقمة بطرق صديقة للبيئة.",
    };
  }
  if (h <= 102) {
    return {
      sizeRange: "92-98 (2-3 سنوات)",
      planTitle: "باقة المستكشف الصغير",
      planDescription:
        "12 قطعة موسمية مختارة بعناية فائقة ومعقمة بطرق صديقة للبيئة.",
    };
  }

  return {
    sizeRange: "104-110 (3-4 سنوات)",
    planTitle: "الأناقة الكاملة",
    planDescription:
      "15 قطعة موسمية مختارة بعناية فائقة ومعقمة بطرق صديقة للبيئة.",
    ageFallback: ageString,
  };
}
function AddChild({
  onBack,
  onSubscript,
  onContinueToPayment,
  onHelpClick,
  className = "",
}) {
  const [childName, setChildName] = useState("زين");
  const [birthDate, setBirthDate] = useState("2023-11-15");
  const [gender, setGender] = useState("male"); // "male" | "female"
  const [sensitiveSkin, setSensitiveSkin] = useState(true);
  const [heightCm, setHeightCm] = useState("92");
  const [weightKg, setWeightKg] = useState("12.8");
  const [shoeSize, setShoeSize] = useState("EU 23");
  const [selectedStyles, setSelectedStyles] = useState([
    "daily_comfort",
    "occasions",
    "organic_cotton",
  ]);
  const navigate = useNavigate();
  const addChildMutation = useAddChild();
  const computedAge = useMemo(() => formatAgeFromDate(birthDate), [birthDate]);

  const recommended = useMemo(
    () => getRecommendedSizeAndPlan(heightCm, computedAge),
    [heightCm, computedAge],
  );

  const displayName = childName.trim() || "طفلك";
  const formattedDateDisplay = birthDate
    ? birthDate.split("-").reverse().join(" / ")
    : "15 / 11 / 2023";

  const toggleStyle = (styleId) => {
    setSelectedStyles((prev) =>
      prev.includes(styleId)
        ? prev.filter((item) => item !== styleId)
        : [...prev, styleId],
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const childData = {
      name: childName.trim(),
      birthDate,
      gender,
      sensitiveSkin,
      height: Number(heightCm),
      weight: Number(weightKg),
      shoeSize,
      preferredStyles: selectedStyles,
    };

    console.log("Sending child data:", childData);

    addChildMutation.mutate(childData, {
      onSuccess: (response) => {
        console.log("Child created successfully:", response);

        // Navigate only after successful creation
        navigate("/sub");
      },

      onError: (error) => {
        console.error(
          "Error creating child:",
          error.response?.data || error.message,
        );
      },
    });
  };

  return (
    <section
      dir="ltr"
      aria-label="أنشئي ملف طفلك"
      className={`bg-[#f5f8f6] py-8 text-right sm:py-10 ${className}`}
    >
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        {/* Page Header + Step Badge */}
        <div className="flex flex-col justify-end gap-4 sm:flex-row sm:items-start">
          <div>
            <SectionHeading
              title="أنشئي ملف طفلك"
              subtitle={`نحن نستخدم هذه التفاصيل لنقترح المقاسات المثالية ونضمن أن كل صندوق يناسب نمو ${displayName} بدقة وعناية.`}
              align="left"
              className="space-y-1.5"
            />
          </div>
        </div>

        {/* Top Note Pill on Left */}
        <div className="mb-4 flex justify-start">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-white px-3.5 py-1.5 text-[11px] font-bold text-text/80 shadow-2xs">
            <LuSparkles
              className="h-3.5 w-3.5 text-[#1E8349]"
              aria-hidden="true"
            />
            <span>مقاسات دقيقة تعني أقصى درجات الاستدامة والراحة</span>
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column in RTL (4 cols): SummaryChild Card + Help Box */}
          <aside className="space-y-4 lg:sticky lg:top-6 lg:col-span-4">
            <SummaryChild
              name={displayName}
              ageLabel={computedAge}
              sizeRange={recommended.sizeRange}
              heightCm={heightCm || "92"}
              weightKg={weightKg || "12.8"}
              planTitle={recommended.planTitle}
              planDescription={recommended.planDescription}
            />

            {/* Help Box */}
            <div className="rounded-[22px] border border-border/70 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between gap-3">
                <div className="text-right">
                  <p className="text-xs font-extrabold text-text">
                    هل تحتاجين مساعدة في اختيار المقاس؟
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed font-medium text-muted">
                    فريق خدمة الأمهات متاح لمساعدتك عبر الواتساب على مدار
                    الساعة.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onHelpClick}
                  aria-label="التواصل مع خدمة الأمهات"
                  className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#eef8f2] text-[#1E8349] transition-colors hover:bg-[#dff1e6]"
                >
                  <LuHeadphones className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </aside>

          {/* Right Column in RTL (8 cols): Child Profile Form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-[26px] border border-border/70 bg-white p-5 shadow-2xs sm:p-7 lg:col-span-8"
          >
            <div className="space-y-5">
              {/* Row 1: Child Name & Birth Date */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="child-name"
                    className="mb-2 block text-xs font-extrabold text-text"
                  >
                    اسم الطفل
                  </label>
                  <div className="relative">
                    <input
                      id="child-name"
                      type="text"
                      value={childName}
                      onChange={(e) => setChildName(e.target.value)}
                      placeholder="زين"
                      className="h-11 w-full rounded-xl border border-border/80 bg-white pr-4 pl-10 text-right text-xs font-bold text-text focus:border-[#1E8349] focus:outline-none"
                    />
                    <LuIdCard
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="child-birthdate"
                    className="mb-2 block text-xs font-extrabold text-text"
                  >
                    تاريخ الميلاد
                  </label>
                  <div className="relative">
                    <input
                      id="child-birthdate"
                      type="date"
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className="h-11 w-full rounded-xl border border-border/80 bg-white pr-4 pl-10 text-left text-xs font-bold text-text focus:border-[#1E8349] focus:outline-none"
                    />
                    <LuCalendar
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] font-bold text-[#1E8349]">
                    العمر الحالي: {computedAge} ({formattedDateDisplay})
                  </p>
                </div>
              </div>

              {/* Row 2: Gender Selector & Sensitive Skin Toggle */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:items-center">
                <div>
                  <span className="mb-2 block text-xs font-extrabold text-text">
                    الجنس
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setGender("male")}
                      className={`flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border text-xs font-extrabold transition-all ${
                        gender === "male"
                          ? "border-[#1E8349] bg-[#1E8349] text-white shadow-2xs"
                          : "border-border/80 bg-white text-text/80 hover:border-[#1E8349]/40"
                      }`}
                    >
                      <LuUser className="h-4 w-4" aria-hidden="true" />
                      <span>ولد</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setGender("female")}
                      className={`flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border text-xs font-extrabold transition-all ${
                        gender === "female"
                          ? "border-[#1E8349] bg-[#1E8349] text-white shadow-2xs"
                          : "border-border/80 bg-white text-text/80 hover:border-[#1E8349]/40"
                      }`}
                    >
                      <LuUserCheck className="h-4 w-4" aria-hidden="true" />
                      <span>بنت</span>
                    </button>
                  </div>
                </div>

                {/* Sensitive Skin Box */}
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-[#f7faf8] p-3.5 sm:mt-5">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={sensitiveSkin}
                    aria-label="بشرة حساسة"
                    onClick={() => setSensitiveSkin((prev) => !prev)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      sensitiveSkin ? "bg-[#1E8349]" : "bg-border"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        sensitiveSkin ? "-translate-x-6" : "-translate-x-1"
                      }`}
                    />
                  </button>

                  <div className="text-right">
                    <p className="text-xs font-extrabold text-text">
                      بشرة حساسة
                    </p>
                    <p className="mt-0.5 text-[10px] leading-relaxed font-medium text-muted">
                      نختار أقمشة قطنية عضوية 100% خالية من المعالجات
                    </p>
                  </div>
                </div>
              </div>

              {/* Row 3: Height (cm) & Weight (kg) */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="child-height"
                    className="mb-2 block text-xs font-extrabold text-text"
                  >
                    الطول (سم)
                  </label>
                  <div className="relative">
                    <input
                      id="child-height"
                      type="number"
                      step="0.5"
                      min="40"
                      max="160"
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value)}
                      className="h-11 w-full rounded-xl border border-border/80 bg-white pr-4 pl-10 text-right text-xs font-bold text-text focus:border-[#1E8349] focus:outline-none"
                    />
                    <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[11px] font-bold text-muted">
                      سم
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="child-weight"
                    className="mb-2 block text-xs font-extrabold text-text"
                  >
                    الوزن (كغ)
                  </label>
                  <div className="relative">
                    <input
                      id="child-weight"
                      type="number"
                      step="0.1"
                      min="2"
                      max="60"
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      className="h-11 w-full rounded-xl border border-border/80 bg-white pr-4 pl-10 text-right text-xs font-bold text-text focus:border-[#1E8349] focus:outline-none"
                    />
                    <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[11px] font-bold text-muted">
                      كغ
                    </span>
                  </div>
                </div>
              </div>

              {/* Row 4: Preferred Shoe Size */}
              <div>
                <span className="mb-2 block text-xs font-extrabold text-text">
                  مقاس الحذاء المفضّل
                </span>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                  {SHOE_SIZES.map((size) => {
                    const active = shoeSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setShoeSize(size)}
                        className={`h-10 cursor-pointer rounded-xl border text-xs font-extrabold transition-all ${
                          active
                            ? "border-[#1E8349] bg-[#1E8349] text-white shadow-2xs"
                            : "border-border/80 bg-white text-text/80 hover:border-[#1E8349]/40"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Row 5: Preferred Styles (Multi-select) */}
              <div>
                <span className="mb-2 block text-xs font-extrabold text-text">
                  الأسلوب المفضّل (يمكن اختيار أكثر من نمط)
                </span>
                <div className="flex flex-wrap items-center gap-2.5 justify-end">
                  {PREFERRED_STYLES.map((styleItem) => {
                    const isSelected = selectedStyles.includes(styleItem.id);
                    return (
                      <button
                        key={styleItem.id}
                        type="button"
                        onClick={() => toggleStyle(styleItem.id)}
                        className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-4 text-xs font-extrabold transition-all ${
                          isSelected
                            ? "border-[#1E8349] bg-[#1E8349] text-white shadow-2xs"
                            : "border-border/80 bg-white text-text/80 hover:border-[#1E8349]/40"
                        }`}
                      >
                        {isSelected && (
                          <LuCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{styleItem.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              {addChildMutation.isError && (
                <div className="rounded-xl bg-red-50 p-3 text-right text-xs font-bold text-red-600">
                  {addChildMutation.error?.response?.data?.message ||
                    "حدث خطأ أثناء إضافة الطفل. يرجى المحاولة مرة أخرى."}
                </div>
              )}
              {/* Footer Actions */}
              <div className="mt-6 flex items-center justify-between gap-4 border-t border-border/60 pt-5">
                <Button
                  type="submit"
                  disabled={addChildMutation.isPending}
                  radius="rounded-xl"
                  className="inline-flex h-11 items-center gap-2 !border-transparent !bg-[#1E8349] px-6 text-xs font-extrabold !text-white shadow-xs transition-colors hover:!bg-[#186b3b]"
                >
                  <span>
                    {addChildMutation.isPending
                      ? "جاري حفظ البيانات..."
                      : "اختاري الباقة"}
                  </span>

                  <LuArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Button>

                <button
                  type="button"
                  onClick={() => (onBack ? onBack() : navigate(-1))}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-border/80 bg-white px-5 text-xs font-extrabold text-text/80 transition-colors hover:bg-[#f4f8f6]"
                >
                  <LuArrowRight className="h-4 w-4" aria-hidden="true" />
                  <span>رجوع</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

function SummaryChild({
  name,
  ageLabel,
  sizeRange,
  heightCm,
  weightKg,
  planTitle,
  planDescription,
}) {
  return (
    <div className="relative overflow-hidden rounded-[26px] border border-[#cde6d8] bg-gradient-to-br from-[#dff2e7] via-[#eaf6ef] to-[#f4faf6] p-5 shadow-2xs">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-[#c9e6d5]/70"
      />

      <div className="relative z-10 space-y-4">
        {/* Top Child Summary Header */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold text-[#1E8349]">
              ملخص ملف {name}
            </p>
            <h2 className="font-title text-lg font-extrabold text-text sm:text-xl">
              {name}، {ageLabel}
            </h2>
          </div>

          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1E8349] text-white shadow-2xs">
            <LuSmile className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>

        {/* Approved Size Card */}
        <div className="rounded-2xl border border-white/70 bg-white/60 p-4 backdrop-blur-[2px]">
          <div className="mb-1 flex items-center justify-start gap-1.5 text-[11px] font-extrabold text-[#1E8349]">
            <LuShieldCheck
              className="h-3.5 w-3.5 shrink-0"
              aria-hidden="true"
            />
            <span>مقاس {name} الحالي المعتمد</span>
          </div>

          <p className="font-title text-base font-extrabold text-text">
            {sizeRange}
          </p>

          <p className="mt-1.5 text-[11px] leading-relaxed font-medium text-text/75">
            تم احتساب المقاس بناءً على الطول {heightCm} سم والوزن {weightKg} كغ
            لضمان راحة مثالية وحرية حركة كاملة.
          </p>
        </div>

        {/* Recommended Plan Card */}
        <div className="rounded-2xl border border-white/70 bg-white/65 p-4">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-muted">
              الباقة الموصى بها
            </span>
            <span className="rounded-md bg-[#dcf0e4] px-2 py-0.5 text-[10px] font-extrabold text-[#1E8349]">
              الأكثر طلباً
            </span>
          </div>

          <p className="font-title text-sm font-extrabold text-text">
            {planTitle}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed font-medium text-muted">
            {planDescription}
          </p>
        </div>

        {/* Circular Hygiene Note */}
        <div className="flex items-start gap-2.5 pt-1 text-[11px] leading-relaxed font-medium text-text/75">
          <LuHeart
            className="mt-0.5 h-4 w-4 shrink-0 text-[#1E8349]"
            aria-hidden="true"
          />
          <p>
            *في شرنقة، ندرك تماماً سرعة نمو أطفالك. جميع قطعنا تخضع لـ 15 مرحلة
            تعقيم وفحص جودة لضمان أمان بشرة {name} تماماً وكأنها جديدة.*
          </p>
        </div>
      </div>
    </div>
  );
}

export default AddChild;
