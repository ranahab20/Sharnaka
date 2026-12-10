import { useState } from "react";
import { AdminButton, AdminField, adminInputClass, Modal, StatusPill } from "../../../components/admin";
import { useApproveTradeIn } from "../../../hooks/use-admin";
import {
  CATEGORY_LABELS,
  CATEGORY_OPTIONS,
  COLOR_LABELS,
  COLOR_OPTIONS,
  CONDITION_LABELS,
  getLabel,
  SIZE_LABELS,
} from "../../../lib/labels";
import { formatDate, formatPrice, imageUrl } from "../../../lib/format";
import { runMutation } from "../shared/admin-actions";

function Detail({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-bold text-stone">{label}</span>
      <span className="text-[15px] text-ink">{children}</span>
    </div>
  );
}

const positive = (value) => value !== "" && Number.isFinite(Number(value)) && Number(value) >= 0.01;

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "يرجى إدخال اسم القطعة في المتجر.";
  if (!values.category) errors.category = "يرجى اختيار الفئة.";
  if (!positive(values.salePrice)) errors.salePrice = "سعر البيع مطلوب وأكبر من 0.";
  if (!positive(values.rentPrice)) errors.rentPrice = "سعر الإيجار مطلوب وأكبر من 0.";
  if (!positive(values.creditValue)) errors.creditValue = "قيمة الرصيد مطلوبة وأكبر من 0.";
  return errors;
}

function NumberField({ id, label, value, onChange, error, hint }) {
  return (
    <AdminField label={label} htmlFor={id} required error={error} hint={hint}>
      <input
        id={id}
        type="number"
        min="1"
        inputMode="numeric"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={adminInputClass}
      />
    </AdminField>
  );
}

// Trade-in details, and in "approve" mode the form that creates the catalogue
// item and credits the parent's wallet (POST /trade-in/:id/approve).
function TradeInReviewModal({ tradeIn, mode, onClose }) {
  const approving = mode === "approve";
  // Category and colour start from what the parent picked; values outside the lists are ignored.
  const [values, setValues] = useState(() => ({
    name: "",
    category: CATEGORY_LABELS[tradeIn.category] ? tradeIn.category : "",
    color: COLOR_LABELS[tradeIn.color] ? tradeIn.color : "",
    salePrice: "",
    rentPrice: "",
    creditValue: "",
  }));
  const [errors, setErrors] = useState({});
  const [confirming, setConfirming] = useState(false);
  const approve = useApproveTradeIn();

  const set = (field) => (value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setConfirming(false);
  };

  const submit = (event) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (!confirming) {
      setConfirming(true);
      return;
    }
    runMutation(
      approve,
      {
        id: tradeIn.id,
        data: {
          name: values.name.trim(),
          category: values.category,
          ...(values.color ? { color: values.color } : {}),
          salePrice: Number(values.salePrice),
          rentPrice: Number(values.rentPrice),
          creditValue: Number(values.creditValue),
        },
      },
      {
        success: `تم قبول الطلب وإضافة ${formatPrice(values.creditValue)} إلى محفظة ${tradeIn.user?.name ?? "العميلة"}.`,
        onSuccess: onClose,
      },
    );
  };

  const images = tradeIn.images ?? [];

  return (
    <Modal
      open
      onClose={onClose}
      title={approving ? "مراجعة طلب البيع" : "تفاصيل طلب البيع"}
      size="lg"
      busy={approve.isPending}
      footer={
        approving ? (
          <>
            <AdminButton type="submit" form="trade-in-form" loading={approve.isPending}>
              {confirming ? "تأكيد وإضافة الرصيد" : "قبول الطلب"}
            </AdminButton>
            <AdminButton variant="secondary" onClick={onClose} disabled={approve.isPending}>
              إلغاء
            </AdminButton>
          </>
        ) : (
          <AdminButton variant="secondary" onClick={onClose}>
            إغلاق
          </AdminButton>
        )
      }
    >
      <div className="flex flex-col gap-5">
        {images.length > 0 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {images.map((image) => (
              <a key={image.id} href={imageUrl(image.imageUrl)} target="_blank" rel="noreferrer" className="shrink-0">
                <img
                  src={imageUrl(image.imageUrl)}
                  alt="صورة القطعة"
                  className="h-32 w-32 rounded-2xl border border-sand object-cover"
                />
              </a>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 rounded-2xl bg-cream p-4 sm:grid-cols-3">
          <Detail label="العميلة">{tradeIn.user?.name ?? "—"}</Detail>
          <Detail label="الهاتف">
            <span dir="ltr">{tradeIn.user?.phone ?? "—"}</span>
          </Detail>
          <Detail label="التاريخ">{formatDate(tradeIn.createdAt)}</Detail>
          <Detail label="المقاس">{getLabel(SIZE_LABELS, tradeIn.size)}</Detail>
          <Detail label="حالة القطعة">{getLabel(CONDITION_LABELS, tradeIn.condition)}</Detail>
          <Detail label="الماركة">{tradeIn.brand?.trim() || "—"}</Detail>
          <Detail label="الفئة">{getLabel(CATEGORY_LABELS, tradeIn.category)}</Detail>
          <Detail label="اللون">{getLabel(COLOR_LABELS, tradeIn.color)}</Detail>
          <Detail label="الحالة">
            <StatusPill group="tradeIn" status={tradeIn.status} />
          </Detail>
          <div className="col-span-2 sm:col-span-3">
            <Detail label="الوصف">{tradeIn.description || "—"}</Detail>
          </div>
          {tradeIn.status === "APPROVED" && (
            <Detail label="الرصيد الممنوح">{formatPrice(tradeIn.creditValue)}</Detail>
          )}
          {(tradeIn.clothingItems ?? []).length > 0 && (
            <Detail label="القطعة في المتجر">{tradeIn.clothingItems.map((item) => item.name).join("، ")}</Detail>
          )}
        </div>

        {approving && (
          <form id="trade-in-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
            <h3 className="font-title text-lg font-bold text-olive">إضافة القطعة إلى المتجر</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <AdminField label="اسم القطعة في المتجر" htmlFor="trade-name" required error={errors.name}>
                <input
                  id="trade-name"
                  value={values.name}
                  maxLength={100}
                  onChange={(event) => set("name")(event.target.value)}
                  className={adminInputClass}
                />
              </AdminField>
              <AdminField label="الفئة" htmlFor="trade-category" required error={errors.category}>
                <select
                  id="trade-category"
                  value={values.category}
                  onChange={(event) => set("category")(event.target.value)}
                  className={`${adminInputClass} cursor-pointer`}
                >
                  <option value="">اختاري الفئة</option>
                  {CATEGORY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </AdminField>
              <AdminField label="اللون" htmlFor="trade-color">
                <select
                  id="trade-color"
                  value={values.color}
                  onChange={(event) => set("color")(event.target.value)}
                  className={`${adminInputClass} cursor-pointer`}
                >
                  {/* Leaving colour out falls back to the trade-in's colour, so "no colour" only fits when it has none. */}
                  {!COLOR_LABELS[tradeIn.color] && <option value="">بدون لون</option>}
                  {COLOR_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </AdminField>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <NumberField id="trade-sale" label="سعر البيع (ل.س)" value={values.salePrice} onChange={set("salePrice")} error={errors.salePrice} />
              <NumberField id="trade-rent" label="سعر الإيجار اليومي (ل.س)" value={values.rentPrice} onChange={set("rentPrice")} error={errors.rentPrice} />
              <NumberField
                id="trade-credit"
                label="رصيد العميلة (ل.س)"
                value={values.creditValue}
                onChange={set("creditValue")}
                error={errors.creditValue}
                hint="يُضاف إلى محفظتها فوراً."
              />
            </div>

            {confirming && (
              <div
                role="alert"
                ref={(node) => node?.scrollIntoView({ block: "nearest", behavior: "smooth" })}
                className="rounded-2xl border border-olive/30 bg-sage-pale px-4 py-3 text-[15px] leading-relaxed text-olive">
                <p className="font-bold">
                  سيتم إضافة {formatPrice(values.creditValue)} إلى محفظة {tradeIn.user?.name ?? "العميلة"}.
                </p>
                <p>
                  وستُضاف «{values.name.trim()}» إلى المتجر ضمن {getLabel(CATEGORY_LABELS, values.category)} بسعر بيع{" "}
                  {formatPrice(values.salePrice)} وإيجار {formatPrice(values.rentPrice)} لليوم. لا يمكن التراجع عن ذلك.
                </p>
              </div>
            )}
          </form>
        )}
      </div>
    </Modal>
  );
}

export default TradeInReviewModal;
