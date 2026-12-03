import React, { useEffect, useState } from "react";
import { CiHeart } from "react-icons/ci";
import { FaHeart } from "react-icons/fa";
import { HiOutlineShoppingBag } from "react-icons/hi2";
import {
  LuCircleCheck,
  LuSparkles,
  LuRuler,
  LuTruck,
  LuRotateCcw,
  LuLeaf,
  LuShieldCheck,
  LuRefreshCw,
} from "react-icons/lu";
import Button from "../../components/Button";

const DETAILS_TABS = [
  { id: "description", label: "وصف القطعة والخامة" },
  { id: "inspection", label: "تقرير الفحص والتعقيم المخبري" },
  { id: "measurements", label: "قياسات القطعة الدقيقة" },
  { id: "policy", label: "سياسة الاستبدال والإرجاع" },
];

function ProductDetails({
  product,
  onAddToCart,
  onToggleFavorite,
  onOpenSizeGuide,
  className = "",
}) {
  const images =
    product?.images && product.images.length > 0
      ? product.images
      : product?.image
        ? [product.image]
        : [];

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [liked, setLiked] = useState(Boolean(product?.isFavorite));
  const [activeTab, setActiveTab] = useState("description");

  useEffect(() => {
    setActiveImageIndex(0);
    setActiveTab("description");
  }, [product?.id]);

  useEffect(() => {
    setLiked(Boolean(product?.isFavorite));
  }, [product?.id, product?.isFavorite]);

  if (!product) return null;

  const {
    id,
    title,
    description,
    brand,
    conditionLabel = "بحالة ممتازة كالجديد",
    inspectionBadge = "مفحوص ومعقم في 7 مراحل",
    stockBadge = "قطعة واحدة متوفرة",
    realPhotoBadge = "صورة حقيقية للقطعة",
    price,
    oldPrice,
    currency = "ل.س",
    taxNote = "شامل ضريبة الفحص والتعقيم المخبري",
    savingsBadge,
    sizeLabel = "2-3 سنوات (98 سم)",
    fitNote,
    sizeValue = "2-3y",
    detailsTitle = "أناقة طبيعية وملمس لطيف على بشرة طفلك",
    detailsBody = "أوفرول من علامة Zara Kids مصنوع من مزيج الكتان العضوي والقطن الطبيعي بنسبة 100%. مما يمنح طفلك تهوية مثالية وحرية حركة كاملة طوال اليوم. يتميز بأزرار خشبية طبيعية على الأكتاف تتيح تعديل الطول مع نمو الطفل، بالإضافة إلى جيب أمامي عملي وخياطة متينة تحافظ على رونق القطعة.",
    materialTags = ["70% كتان عضوي", "30% قطن عضوي", "أزرار خشب طبيعي"],
    ecoImpact = {
      title: "أثر بيئي إيجابي",
      description:
        "باختيارك هذه القطعة المجددة، تساهمين في توفير 1,800 لتر من المياه وتقليل الانبعاثات الكربونية بنسبة 65%.",
    },
    inspectionReport = {
      summary:
        "تم فحص القطعة يدوياً وتعقيمها بالبخار الآمن على بشرة الأطفال وفق بروتوكول من 7 مراحل لضمان الخلو من البقع والوبر والروائح.",
      steps: [
        "فحص سلامة الخياطة والأزرار والسحابات",
        "التحقق من حالة القماش وخلوه من التلف أو الوبر الزائد",
        "تنظيف وتعقيم بالبخار بدرجات حرارة آمنة وخالية من المواد الكيميائية الضارة",
        "تغليف صحي محكم قبل الشحن",
      ],
    },
    measurements = {
      sizeLabel: "2-3 سنوات (98 سم)",
      rows: [
        { label: "الطول الكلي", value: "52 سم" },
        { label: "عرض الصدر", value: "31 سم" },
        { label: "طول الأشرطة القابلة للتعديل", value: "حتى 4 سم إضافية" },
      ],
    },
    returnPolicy = {
      summary:
        "يمكنك طلب الاستبدال أو الإرجاع خلال 7 أيام من تاريخ الاستلام بشرط بقاء القطعة بحالتها الأصلية ومع بطاقة الفحص الخاصة بها.",
      notes: [
        "استبدال سريع في حال عدم ملاءمة المقاس للطفل",
        "إرجاع ميسّر خلال 7 أيام من الاستلام",
      ],
    },
  } = product;

  const activeImage = images[activeImageIndex] || product.image;

  const computedSavings =
    savingsBadge ||
    (typeof price === "number" &&
    typeof oldPrice === "number" &&
    oldPrice > price
      ? `وفّرتِ ${Math.round(((oldPrice - price) / oldPrice) * 100)}% مقارنة بالجديد`
      : null);

  const formattedPrice =
    typeof price === "number" ? price.toLocaleString("en-US") : price;
  const formattedOldPrice =
    typeof oldPrice === "number" ? oldPrice.toLocaleString("en-US") : oldPrice;

  const handleHeartClick = () => {
    const nextState = !liked;
    setLiked(nextState);
    onToggleFavorite?.(id, nextState);
  };

  const handleOpenGuideTab = () => {
    setActiveTab("measurements");
    onOpenSizeGuide?.(sizeValue);
  };

  return (
    <section
      aria-label={title || "تفاصيل المنتج"}
      className={`text-right ${className}`}
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Right Column in RTL (7 cols): Badges, Title, Price, Size, Actions, Trust Row */}
        <div className="space-y-5 lg:col-span-7">
          {/* Condition & Brand Pill */}
          <div>
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#cce5d6] bg-[#eef8f2] px-3 py-1 text-[11px] font-bold text-[#1E8349]">
              <LuCircleCheck
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>
                {conditionLabel}
                {brand ? ` • ${brand}` : ""}
              </span>
            </div>

            {/* Product Title & Description */}
            <h1 className="font-title mb-2.5 text-2xl font-bold text-text sm:text-3xl">
              {title}
            </h1>
            {description && (
              <p className="max-w-2xl text-xs leading-relaxed font-medium text-muted sm:text-sm">
                {description}
              </p>
            )}
          </div>

          {/* Single-Piece Stock Pill */}
          {stockBadge && (
            <div>
              <span className="inline-flex items-center rounded-full bg-[#fdeae4] px-3 py-1 text-[11px] font-extrabold text-[#c25934]">
                {stockBadge}
              </span>
            </div>
          )}

          {/* Price + Size Split Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-stretch">
            {/* Price Block */}
            <div className="flex flex-col justify-between rounded-2xl border border-border/70 bg-white/70 p-4 sm:col-span-7">
              <div>
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-title text-2xl font-bold text-text sm:text-[28px]">
                    {formattedPrice}
                  </span>
                  <span className="text-xs font-extrabold text-muted">
                    {currency}
                  </span>
                </div>

                {formattedOldPrice && (
                  <p className="mt-0.5 text-xs font-medium text-muted line-through">
                    {formattedOldPrice} {currency}
                  </p>
                )}

                {taxNote && (
                  <p className="mt-1.5 text-[11px] font-medium text-muted">
                    {taxNote}
                  </p>
                )}
              </div>

              {computedSavings && (
                <div className="mt-3">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#fdeae4] px-3 py-1.5 text-[11px] font-extrabold text-[#c25934]">
                    <LuSparkles
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{computedSavings}</span>
                  </span>
                </div>
              )}
            </div>

            {/* Available Size & Fit Box */}
            <div className="flex flex-col justify-between rounded-2xl border border-border/80 bg-white p-4 sm:col-span-5">
              <div className="space-y-2.5">
                <p className="text-xs font-extrabold text-text">
                  المقاس المتوفر
                </p>

                {fitNote && (
                  <div className="inline-flex w-full items-center justify-center gap-1 rounded-full bg-[#eef8f2] px-2.5 py-1 text-[10px] font-bold text-[#1E8349]">
                    <LuCircleCheck
                      className="h-3 w-3 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{fitNote} ✓</span>
                  </div>
                )}

                <div className="flex h-10 w-full items-center justify-center rounded-xl bg-[#1E8349] px-3 text-xs font-extrabold text-white">
                  {sizeLabel}
                </div>
              </div>

              <button
                type="button"
                onClick={handleOpenGuideTab}
                className="mt-3 inline-flex cursor-pointer items-center justify-center gap-1.5 text-[11px] font-bold text-muted transition-colors hover:text-text"
              >
                <LuRuler className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>جدول القياسات الدقيقة</span>
              </button>
            </div>
          </div>

          {/* Primary Add to Cart + Favorite Button Row */}
          <div className="flex items-center gap-3 pt-1">
            <Button
              type="button"
              onClick={() => onAddToCart?.(product)}
              radius="rounded-full"
              className="flex h-12 flex-1 items-center justify-center gap-2 !border-transparent !bg-[#1E8349] px-6 text-sm font-extrabold !text-white shadow-xs transition-colors hover:!bg-[#186b3b]"
            >
              <HiOutlineShoppingBag
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>أضيفي إلى السلة</span>
            </Button>

            <button
              type="button"
              onClick={handleHeartClick}
              aria-label="أضيفي للمفضلة"
              className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-border/90 bg-white px-5 text-xs font-extrabold text-text transition-colors hover:border-[#1E8349]/50 hover:bg-surface"
            >
              {liked ? (
                <FaHeart
                  className="h-4 w-4 text-[#d96b43]"
                  aria-hidden="true"
                />
              ) : (
                <CiHeart className="h-5 w-5 text-text/80" aria-hidden="true" />
              )}
              <span>أضيفي للمفضلة</span>
            </button>
          </div>

          {/* Trust & Service Highlights Row */}
          <div className="grid grid-cols-3 gap-3 border-t border-border/70 pt-4 text-center sm:text-right">
            <div className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-white/60 p-2.5 sm:flex-row sm:justify-start sm:gap-2.5">
              <LuTruck
                className="h-4 w-4 shrink-0 text-[#1E8349]"
                aria-hidden="true"
              />
              <div>
                <p className="text-[11px] font-extrabold text-text">
                  توصيل سريع
                </p>
                <p className="text-[10px] font-medium text-muted">
                  لجميع المحافظات
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-white/60 p-2.5 sm:flex-row sm:justify-start sm:gap-2.5">
              <LuSparkles
                className="h-4 w-4 shrink-0 text-[#1E8349]"
                aria-hidden="true"
              />
              <div>
                <p className="text-[11px] font-extrabold text-text">
                  تعقيم بالبخار
                </p>
                <p className="text-[10px] font-medium text-muted">
                  خالي من المواد الكيميائية
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-white/60 p-2.5 sm:flex-row sm:justify-start sm:gap-2.5">
              <LuRotateCcw
                className="h-4 w-4 shrink-0 text-[#1E8349]"
                aria-hidden="true"
              />
              <div>
                <p className="text-[11px] font-extrabold text-text">
                  إرجاع مرن
                </p>
                <p className="text-[10px] font-medium text-muted">
                  خلال 7 أيام من الاستلام
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Left Column in RTL (5 cols): Main Image + Thumbnail Strip */}
        <div className="space-y-3.5 lg:col-span-5">
          <div className="relative overflow-hidden rounded-[26px] border border-border/80 bg-[#f5f6f4] shadow-2xs">
            <img
              src={activeImage}
              alt={title}
              className="aspect-[4/4.3] w-full object-cover object-center transition-transform duration-300"
            />

            {/* Top-Left Inspection Badge */}
            {inspectionBadge && (
              <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#1E8349] shadow-2xs backdrop-blur-xs">
                <LuCircleCheck
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{inspectionBadge}</span>
              </span>
            )}

            {/* Bottom-Right Real Photo Pill */}
            {realPhotoBadge && (
              <span className="absolute right-3.5 bottom-3.5 inline-flex items-center rounded-full bg-[#1f2623]/80 px-3 py-1 text-[10px] font-bold text-white backdrop-blur-xs">
                {realPhotoBadge}
              </span>
            )}
          </div>

          {/* Thumbnail Strip */}
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2.5">
              {images.map((imgSrc, idx) => {
                const isSelected = idx === activeImageIndex;
                return (
                  <button
                    key={`${imgSrc}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={`صورة المنتج ${idx + 1}`}
                    className={`cursor-pointer overflow-hidden rounded-2xl border bg-[#f5f6f4] transition-all ${
                      isSelected
                        ? "border-[#1E8349] ring-2 ring-[#1E8349]/30"
                        : "border-border/80 opacity-80 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgSrc}
                      alt={`${title} - ${idx + 1}`}
                      className="aspect-square w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Tabs Section Inside ProductDetails */}
      <div className="mt-10">
        {/* Tab Pills Bar */}
        <div
          role="tablist"
          aria-label="تبويبات تفاصيل المنتج"
          className="mb-5 flex flex-wrap items-center justify-start gap-2.5"
        >
          {DETAILS_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer rounded-full px-5 py-2.5 text-xs font-extrabold transition-all sm:text-sm ${
                  isActive
                    ? "bg-[#1E8349] text-white shadow-2xs"
                    : "border border-border/80 bg-white text-muted hover:border-[#1E8349]/40 hover:text-text"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Active Tab Content Panel */}
        <div className="rounded-[26px] border border-border/80 bg-white p-6 shadow-2xs sm:p-8">
          {activeTab === "description" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
              {ecoImpact && (
                <div className="relative overflow-hidden rounded-2xl border border-[#d6ece0] bg-[#eef7f2] p-5 lg:col-span-4">
                  <div className="relative z-10 text-right">
                    <div className="mb-2.5 flex items-center justify-end gap-2 text-[#1E8349]">
                      <span className="text-sm font-extrabold">
                        {ecoImpact.title}
                      </span>
                      <LuLeaf
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-xs leading-relaxed font-medium text-text/85 sm:text-[13px]">
                      {ecoImpact.description}
                    </p>
                  </div>

                  <LuLeaf
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-5 -left-5 h-28 w-28 rotate-12 text-white/75"
                  />
                </div>
              )}

              <div className="space-y-4 text-right lg:col-span-8">
                <h2 className="font-title text-xl font-bold text-text sm:text-2xl">
                  {detailsTitle}
                </h2>

                <p className="text-xs leading-loose font-medium text-muted sm:text-sm">
                  {detailsBody}
                </p>

                {materialTags?.length > 0 && (
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                    {materialTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[#d8ebe0] bg-[#f3f9f5] px-3.5 py-1 text-[11px] font-bold text-[#1f5c3e]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "inspection" && (
            <div className="space-y-4 text-right">
              <div className="flex items-center justify-end gap-2 text-[#1E8349]">
                <h2 className="font-title text-lg font-bold text-text sm:text-xl">
                  تقرير الفحص والتعقيم المخبري
                </h2>
                <LuShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
              </div>
              <p className="text-xs leading-relaxed font-medium text-muted sm:text-sm">
                {inspectionReport.summary}
              </p>
              <ul className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
                {inspectionReport.steps.map((step) => (
                  <li
                    key={step}
                    className="rounded-xl border border-border/70 bg-[#f8fbf9] px-4 py-2.5 text-xs font-bold text-text"
                  >
                    {step}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === "measurements" && (
            <div className="space-y-4 text-right">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#eef8f2] px-3 py-1 text-xs font-extrabold text-[#1E8349]">
                  {measurements.sizeLabel}
                </span>
                <div className="flex items-center gap-2">
                  <h2 className="font-title text-lg font-bold text-text sm:text-xl">
                    قياسات القطعة الدقيقة
                  </h2>
                  <LuRuler
                    className="h-5 w-5 shrink-0 text-[#1E8349]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {measurements.rows.map((row) => (
                  <div
                    key={row.label}
                    className="rounded-2xl border border-border/70 bg-[#f8fbf9] p-4"
                  >
                    <p className="text-xs font-medium text-muted">
                      {row.label}
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-text">
                      {row.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "policy" && (
            <div className="space-y-4 text-right">
              <div className="flex items-center justify-end gap-2 text-[#1E8349]">
                <h2 className="font-title text-lg font-bold text-text sm:text-xl">
                  سياسة الاستبدال والإرجاع
                </h2>
                <LuRefreshCw className="h-5 w-5 shrink-0" aria-hidden="true" />
              </div>
              <p className="text-xs leading-relaxed font-medium text-muted sm:text-sm">
                {returnPolicy.summary}
              </p>
              <ul className="space-y-2 pt-1">
                {returnPolicy.notes.map((note) => (
                  <li
                    key={note}
                    className="rounded-xl border border-border/70 bg-[#f8fbf9] px-4 py-2.5 text-xs font-bold text-text"
                  >
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;