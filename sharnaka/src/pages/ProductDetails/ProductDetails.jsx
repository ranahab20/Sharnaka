import { useState } from "react";
import { Link } from "react-router-dom";
import { HiOutlineShoppingBag } from "react-icons/hi2";
import {
  LuCalendarDays,
  LuCircleAlert,
  LuCircleCheck,
  LuLeaf,
  LuShieldCheck,
  LuShoppingCart,
  LuSparkles,
  LuTruck,
} from "react-icons/lu";
import Button from "../../components/Button";
import Spinner from "../../components/Spinner";
import { formatPrice, imageUrl, PLACEHOLDER_IMAGE } from "../../lib/format";
import {
  CATEGORY_LABELS,
  COLOR_META,
  CONDITION_LABELS,
  SIZE_LABELS,
  getLabel,
} from "../../lib/labels";

const TABS = [
  { id: "description", label: "وصف القطعة" },
  { id: "details", label: "المواصفات" },
  { id: "hygiene", label: "الفحص والتعقيم" },
];

const HYGIENE_STEPS = [
  "فحص سلامة الخياطة والأزرار والسحابات",
  "التحقق من حالة القماش وخلوه من البقع والتلف",
  "تنظيف وتعقيم بالبخار بدرجات حرارة آمنة على بشرة الأطفال",
  "تغليف صحي محكم قبل التوصيل",
];

// Product details for one catalog item (GET /catalog/items/:id).
// cart: { inCart, isAdding, blockReason, onAdd }.
function ProductDetails({ item, cart, canRent }) {
  const images = item.images?.length ? item.images.map((image) => imageUrl(image)) : [PLACEHOLDER_IMAGE];
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeTab, setActiveTab] = useState("description");

  const sizeLabel = getLabel(SIZE_LABELS, item.size);
  const conditionLabel = getLabel(CONDITION_LABELS, item.condition);
  const color = COLOR_META[item.color];

  const specs = [
    { label: "المقاس", value: sizeLabel },
    { label: "الحالة", value: conditionLabel },
    { label: "الفئة", value: getLabel(CATEGORY_LABELS, item.category) },
    { label: "الماركة", value: item.brand || "—" },
    { label: "اللون", value: color?.label ?? "—" },
  ];

  return (
    <section aria-label={item.name} className="text-right">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Info column (right in RTL) */}
        <div className="space-y-5 lg:col-span-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-[11px] font-bold text-olive">
              <LuCircleCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {conditionLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-pale px-3 py-1 text-[11px] font-bold text-olive">
              <LuSparkles className="h-3.5 w-3.5" aria-hidden="true" />
              مفحوصة ومعقمة
            </span>
          </div>

          <div>
            {item.brand && <p className="mb-1 text-sm font-bold text-text/70">{item.brand}</p>}
            <h1 className="font-title text-2xl font-bold text-text sm:text-3xl">{item.name}</h1>
          </div>

          <p className="font-title text-3xl font-bold text-text">{formatPrice(item.salePrice)}</p>

          <div className="flex flex-wrap gap-2">
            <span className="rounded-xl border-2 border-olive bg-white/50 px-4 py-2 text-sm font-bold text-olive">
              المقاس: {sizeLabel}
            </span>
            {color && (
              <span className="inline-flex items-center gap-2 rounded-xl border border-sand-line bg-white/50 px-4 py-2 text-sm font-bold text-text">
                <span
                  className="h-4 w-4 rounded-full border border-black/15"
                  style={{ background: color.swatch }}
                  aria-hidden="true"
                />
                {color.label}
              </span>
            )}
          </div>

          {cart.blockReason && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-2xl bg-rose px-4 py-3 text-sm font-bold text-rose-ink"
            >
              <LuCircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {cart.blockReason}
            </div>
          )}

          <div className="space-y-3">
            {cart.inCart ? (
              <Link
                to="/cart"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-olive bg-white/60 text-sm font-extrabold text-olive transition-colors hover:bg-white"
              >
                <LuShoppingCart className="h-5 w-5" aria-hidden="true" />
                القطعة في السلة · عرض السلة
              </Link>
            ) : (
              <Button
                onClick={cart.onAdd}
                disabled={cart.isAdding || Boolean(cart.blockReason)}
                radius="rounded-2xl"
                className="flex h-12 w-full items-center justify-center gap-2 !border-transparent !bg-olive text-sm font-extrabold !text-white hover:!bg-ink"
              >
                {cart.isAdding ? (
                  <Spinner size="sm" label="جاري الإضافة" />
                ) : (
                  <HiOutlineShoppingBag className="h-5 w-5" aria-hidden="true" />
                )}
                {cart.blockReason ? "غير متاحة للشراء" : "أضيفي للسلة"}
              </Button>
            )}

            {canRent && (
              <Link
                to={`/rent/product/${item.id}`}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-sand-line bg-cream text-sm font-bold text-olive transition-colors hover:border-olive"
              >
                <LuCalendarDays className="h-4 w-4" aria-hidden="true" />
                متاحة للإيجار أيضاً · احجزي لمناسبتك
              </Link>
            )}
          </div>

          <ul className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold text-text">
            <li className="flex flex-col items-center gap-1.5 rounded-2xl bg-card px-2 py-3">
              <LuShieldCheck className="h-5 w-5 text-olive" aria-hidden="true" />
              تعقيم مخبري
            </li>
            <li className="flex flex-col items-center gap-1.5 rounded-2xl bg-card px-2 py-3">
              <LuTruck className="h-5 w-5 text-olive" aria-hidden="true" />
              توصيل لباب المنزل
            </li>
            <li className="flex flex-col items-center gap-1.5 rounded-2xl bg-card px-2 py-3">
              <LuLeaf className="h-5 w-5 text-olive" aria-hidden="true" />
              اختيار مستدام
            </li>
          </ul>
        </div>

        {/* Gallery (left in RTL) */}
        <div className="order-first space-y-3 lg:order-none lg:col-span-7">
          <div className="overflow-hidden rounded-[24px] border border-border bg-[#f5f6f4]">
            <img
              src={images[activeIndex] ?? images[0]}
              alt={item.name}
              className="aspect-[4/3.4] w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((src, index) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`عرض الصورة ${index + 1}`}
                  aria-pressed={activeIndex === index}
                  className={`cursor-pointer overflow-hidden rounded-2xl border-2 transition-colors ${
                    activeIndex === index ? "border-olive" : "border-transparent hover:border-sand-line"
                  }`}
                >
                  <img src={src} alt="" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-10 rounded-[24px] border border-border bg-card p-5 sm:p-7">
        <div role="tablist" aria-label="تفاصيل القطعة" className="mb-5 flex flex-wrap gap-2 border-b border-border pb-4">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`cursor-pointer rounded-full px-4 py-2 text-xs font-extrabold transition-colors ${
                activeTab === tab.id ? "bg-olive text-white" : "bg-white/50 text-text hover:bg-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div role="tabpanel" className="text-sm leading-relaxed text-text">
          {activeTab === "description" &&
            (item.description ? (
              <p>{item.description}</p>
            ) : (
              <p className="text-text/70">لا يوجد وصف إضافي لهذه القطعة.</p>
            ))}

          {activeTab === "details" && (
            <dl className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
              {specs.map((spec) => (
                <div key={spec.label} className="flex justify-between border-b border-border/60 pb-2">
                  <dt className="text-text/70">{spec.label}</dt>
                  <dd className="font-bold">{spec.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {activeTab === "hygiene" && (
            <ul className="space-y-2">
              {HYGIENE_STEPS.map((step) => (
                <li key={step} className="flex items-start gap-2">
                  <LuCircleCheck className="mt-1 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                  {step}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;
