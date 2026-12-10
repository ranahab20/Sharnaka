import { useEffect, useRef, useState } from "react";
import {
  LuCamera,
  LuRefreshCw,
  LuTag,
  LuBaby,
  LuShirt,
  LuPlus,
  LuCheck,
  LuWallet,
  LuBanknote,
  LuArrowLeft,
  LuTrash2,
  LuImagePlus,
} from "react-icons/lu";
import Button from "../../../components/Button";

const DEFAULT_CHILDREN_OPTIONS = [
  {
    id: "child-zain",
    name: "زين",
    ageShort: "3 سنوات",
    defaultSize: "2 - 3 سنوات",
  },
  {
    id: "child-kareem",
    name: "كريم",
    ageShort: "9 أشهر",
    defaultSize: "6 - 9 أشهر",
  },
];

const ITEM_TYPES = [
  { id: "romper", label: "أوفرول", icon: "romper" },
  { id: "dress", label: "فستان", icon: "dress" },
  { id: "jacket", label: "جاكيت", icon: "jacket" },
  { id: "set", label: "طقم كامل", icon: "set" },
];

const ITEM_CONDITIONS = [
  {
    id: "NEW_WITH_TAGS",
    title: "كالجديد لم يُلبس",
    description: "مع البطاقة الأصلية أو بدون أي أثر استخدام",
  },
  {
    id: "EXCELLENT",
    title: "ممتاز",
    description: "استخدام خفيف جداً، ألوان زاهية ونظيفة",
  },
  {
    id: "VERY_GOOD",
    title: "جيد جداً",
    description: "استخدام معتدل بدون بقع أو تمزق",
  },
];

const PHOTO_SLOTS = [
  {
    key: "front",
    title: "صورة أمامية",
    subtitle: "تظهر كامل القطعة بوضوح",
    Icon: LuCamera,
  },
  {
    key: "back",
    title: "صورة خلفية",
    subtitle: "للتأكد من سلامة الظهر",
    Icon: LuRefreshCw,
  },
  {
    key: "label",
    title: "بطاقة الماركة والمقاس",
    subtitle: "صورة واضحة للتيّكت الداخلي",
    Icon: LuTag,
  },
];

const PAYOUT_METHODS = [
  {
    id: "WALLET",
    title: "إيداع في محفظة شرنقة (+15% رصيد إضافي مجاني)",
    description:
      "استخدمي الرصيد فوراً لشراء ملابس بمقاسات أكبر أو الاشتراكات في الصناديق الشهرية.",
    badge: "الخيار الأوفر",
    Icon: LuWallet,
  },
  {
    id: "CASH",
    title: "استلام نقدي عند الفحص",
    description:
      "يتم تسليم المبلغ نقداً فور اعتماد القطعة من قبل فريق الفحص والجودة.",
    badge: null,
    Icon: LuBanknote,
  },
];

function ItemTypeIcon({ type }) {
  switch (type) {
    case "jacket":
      return <LuShirt className="h-4 w-4" aria-hidden="true" />;
    case "set":
      return <LuShirt className="h-4 w-4" aria-hidden="true" />;
    default:
      return <LuBaby className="h-4 w-4" aria-hidden="true" />;
  }
}

function ItemDetails({
  childrenProfiles = DEFAULT_CHILDREN_OPTIONS,
  onSubmitSellRequest,
  isSubmitting = false,
  className = "",
}) {
  const [selectedChildId, setSelectedChildId] = useState(
    childrenProfiles[0]?.id || "",
  );
  const [manualEntry, setManualEntry] = useState(false);
  const [itemType, setItemType] = useState("romper");
  const [brand, setBrand] = useState("");
  const [sizeOrAge, setSizeOrAge] = useState(
    childrenProfiles[0]?.defaultSize || "2 - 3 سنوات",
  );
  const [condition, setCondition] = useState("NEW_WITH_TAGS");

  const [photos, setPhotos] = useState({
    front: null,
    back: null,
    label: null,
  });
  const [photoPreviews, setPhotoPreviews] = useState({
    front: null,
    back: null,
    label: null,
  });

  const [payoutMethod, setPayoutMethod] = useState("WALLET");
  const [errorMessage, setErrorMessage] = useState("");

  const fileInputRefs = useRef({});

  useEffect(() => {
    return () => {
      Object.values(photoPreviews).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, [photoPreviews]);

  const handleSelectChild = (child) => {
    setManualEntry(false);
    setSelectedChildId(child.id);
    if (child.defaultSize) {
      setSizeOrAge(child.defaultSize);
    }
  };

  const handleEnableManualEntry = () => {
    setManualEntry(true);
    setSelectedChildId("");
  };

  const handlePhotoChange = (slotKey, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);

    setPhotoPreviews((prev) => {
      if (prev[slotKey]) URL.revokeObjectURL(prev[slotKey]);
      return { ...prev, [slotKey]: previewUrl };
    });

    setPhotos((prev) => ({
      ...prev,
      [slotKey]: file,
    }));
  };

  const handleRemovePhoto = (slotKey, e) => {
    e.stopPropagation();
    if (photoPreviews[slotKey]) {
      URL.revokeObjectURL(photoPreviews[slotKey]);
    }
    setPhotoPreviews((prev) => ({ ...prev, [slotKey]: null }));
    setPhotos((prev) => ({ ...prev, [slotKey]: null }));
    if (fileInputRefs.current[slotKey]) {
      fileInputRefs.current[slotKey].value = "";
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!brand.trim() || !sizeOrAge.trim()) {
      setErrorMessage("يرجى إدخال الماركة والمقاس / العمر لإتمام الطلب.");
      return;
    }

    const description = [
      `نوع القطعة: ${ITEM_TYPES.find((item) => item.id === itemType)?.label}`,
      `الماركة: ${brand.trim()}`,
      `المقاس: ${sizeOrAge.trim()}`,
      `الحالة: ${ITEM_CONDITIONS.find((item) => item.id === condition)?.title}`,
      `طريقة استلام الرصيد: ${payoutMethod === "WALLET" ? "المحفظة" : "نقداً"}`,
    ].join(" | ");

    onSubmitSellRequest?.({
      description,
      images: Object.values(photos).filter(Boolean),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      dir="rtl"
      className={`rounded-[24px] border border-border/80 bg-card dark:bg-surface p-5 text-right shadow-2xs sm:p-7 ${className}`}
    >
      {errorMessage && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-[#f3c6c2] bg-[#fff2f0] px-4 py-3 text-xs font-bold text-[#c25934]"
        >
          {errorMessage}
        </div>
      )}

      {/* Step 01: Item Details */}
      <div className="space-y-4 ">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#e8f6ee] dark:bg-surface-alt text-[11px] font-extrabold text-[#1E8349]">
              01
            </span>
            <h2 className="font-title text-base font-bold text-text sm:text-lg">
              تفاصيل القطعة
            </h2>
          </div>
          <span className="text-[11px] font-medium text-text">
            جميع الحقول مطلوبة
          </span>
        </div>

        {/* Quick Child Selector */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-bold text-text">
            لمن هذه القطعة؟ (اختيار سريع من ملفات أطفالك):
          </span>

          {childrenProfiles.map((child) => {
            const isSelected = !manualEntry && selectedChildId === child.id;
            return (
              <button
                key={child.id}
                type="button"
                onClick={() => handleSelectChild(child)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold transition-colors ${
                  isSelected
                    ? "border-[#1E8349] bg-primary text-white"
                    : "border-border/80 bg-white dark:bg-surface-alt text-text hover:border-[#1E8349]"
                }`}
              >
                <LuBaby className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {child.name} ({child.ageShort})
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleEnableManualEntry}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
              manualEntry
                ? "border-[#1E8349] bg-[#eef8f2] text-[#156336]"
                : "border-border/80 bg-[#f8faf9] dark:bg-surface-alt text-text hover:text-text"
            }`}
          >
            <LuPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>إدخال يدوي</span>
          </button>
        </div>

        {/* Item Type Grid */}
        <div>
          <label className="mb-2 block text-xs font-bold text-text">
            نوع القطعة
          </label>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {ITEM_TYPES.map((type) => {
              const active = itemType === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setItemType(type.id)}
                  className={`flex h-16 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border text-xs font-extrabold transition-all ${
                    active
                      ? "border-[#1E8349] bg-[#eef8f2] dark:bg-surface-alt text-[#156336]"
                      : "border-border/80 bg-white dark:bg-surface-alt text-text hover:border-[#b8dac7]"
                  }`}
                >
                  <ItemTypeIcon type={type.icon} />
                  <span>{type.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Brand & Size / Age Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sell-brand"
              className="mb-1.5 block text-xs font-bold text-text"
            >
              الماركة
            </label>
            <input
              id="sell-brand"
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="مثال: Carter's, Zara Kids, H&M"
              className="h-11 w-full rounded-xl border border-border/90 bg-white dark:bg-surface-alt px-3.5 text-right text-xs font-medium text-text placeholder:text-text/60 focus:border-[#1E8349] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="sell-size"
              className="mb-1.5 block text-xs font-bold text-text"
            >
              المقاس / العمر
            </label>
            <input
              id="sell-size"
              type="text"
              value={sizeOrAge}
              onChange={(e) => setSizeOrAge(e.target.value)}
              placeholder="2 - 3 سنوات"
              className="h-11 w-full rounded-xl border border-border/90 bg-white dark:bg-surface-alt px-3.5 text-right text-xs font-bold text-text placeholder:text-text/60 focus:border-[#1E8349] focus:outline-none"
            />
          </div>
        </div>

        {/* Condition Cards */}
        <div>
          <label className="mb-2 block text-xs font-bold text-text">
            حالة القطعة
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {ITEM_CONDITIONS.map((cond) => {
              const selected = condition === cond.id;
              return (
                <button
                  key={cond.id}
                  type="button"
                  onClick={() => setCondition(cond.id)}
                  className={`flex cursor-pointer flex-col items-start justify-between rounded-2xl border p-3.5 text-right transition-all ${
                    selected
                      ? "border-[#1E8349] bg-[#eef8f2] dark:bg-surface-alt"
                      : "border-border/80 bg-white dark:bg-surface-alt hover:border-[#b8dac7]"
                  }`}
                >
                  <div className="mb-1.5 flex w-full items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-text">
                      {cond.title}
                    </span>
                    {selected ? (
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#1E8349] text-white">
                        <LuCheck className="h-2.5 w-2.5" aria-hidden="true" />
                      </span>
                    ) : (
                      <span className="h-4 w-4 rounded-full border border-border" />
                    )}
                  </div>
                  <p className="text-[11px] leading-relaxed font-medium text-text">
                    {cond.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Step 02: Item Photos */}
      <div className="mt-7 space-y-3 border-t border-border/60 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#e8f6ee] dark:bg-surface-alt text-[11px] font-extrabold text-[#1E8349]">
              02
            </span>
            <h2 className="font-title text-base font-bold text-text sm:text-lg">
              صور القطعة
            </h2>
          </div>
          <span className="text-[11px] font-medium text-text">
            اسحبي الصور وأفلتيها أو انقري للرفع
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          {PHOTO_SLOTS.map(({ key, title, subtitle, Icon }) => {
            const previewUrl = photoPreviews[key];
            return (
              <div
                key={key}
                role="button"
                tabIndex={0}
                onClick={() => fileInputRefs.current[key]?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRefs.current[key]?.click();
                  }
                }}
                className="group relative flex min-h-[155px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[#c7ddd1] bg-[#f8fbf9] dark:bg-surface-alt p-4 text-center transition-all hover:border-[#1E8349] hover:bg-[#eef8f2]"
              >
                <input
                  ref={(el) => {
                    fileInputRefs.current[key] = el;
                  }}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePhotoChange(key, e)}
                  className="sr-only"
                />

                {previewUrl ? (
                  <>
                    <img
                      src={previewUrl}
                      alt={title}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/35 opacity-0 transition-opacity group-hover:opacity-100" />
                    <div className="relative z-10 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold text-text shadow-2xs">
                        <LuImagePlus className="h-3 w-3 text-[#1E8349]" />
                        <span>تغيير</span>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleRemovePhoto(key, e)}
                        aria-label={`حذف ${title}`}
                        className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#c25934] shadow-2xs hover:bg-[#fff2f0]"
                      >
                        <LuTrash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-[#e5f3ea] dark:bg-surface text-[#1E8349]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <p className="text-xs font-extrabold text-text">{title}</p>
                    <p className="mt-1 text-[10px] font-medium text-text">
                      {subtitle}
                    </p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 03: Payout Method */}
      <div className="mt-7 space-y-3 border-t border-border/60 pt-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#e8f6ee] dark:bg-surface-alt text-[11px] font-extrabold text-[#1E8349]">
            03
          </span>
          <h2 className="font-title text-base font-bold text-text sm:text-lg">
            طريقة استلام الرصيد
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {PAYOUT_METHODS.map((method) => {
            const isSelected = payoutMethod === method.id;
            const MethodIcon = method.Icon;
            return (
              <button
                key={method.id}
                type="button"
                onClick={() => setPayoutMethod(method.id)}
                className={`relative flex cursor-pointer flex-col items-start justify-between rounded-2xl border p-4 text-right transition-all ${
                  isSelected
                    ? "border-[#1E8349] bg-[#eef8f2] dark:bg-surface-alt"
                    : "border-border/80 bg-white dark:bg-surface-alt hover:border-[#b8dac7]"
                }`}
              >
                {method.badge && (
                  <span className="mb-2 rounded-full bg-[#1E8349] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                    {method.badge}
                  </span>
                )}

                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white dark:bg-surface text-[#1E8349] shadow-2xs">
                    <MethodIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-text">
                      {method.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed font-medium text-text">
                      {method.description}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit CTA */}
      <div className="mt-6 flex justify-end">
        <Button
          type="submit"
          disabled={isSubmitting}
          radius="rounded-full"
          className="flex h-11 items-center justify-center gap-2 !border-transparent !bg- px-6 text-xs font-extrabold !text-white shadow-2xs transition-colors hover:!bg-card hover:!text-text disabled:opacity-60"
        >
          <span>
            {isSubmitting ? "جاري الإرسال..." : "إرسال الطلب للفحص والتقييم"}
          </span>
          <LuArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
}

export default ItemDetails;
