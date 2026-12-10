import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  LuArrowLeft,
  LuBanknote,
  LuCamera,
  LuCheck,
  LuImagePlus,
  LuSmile,
  LuWallet,
  LuX,
} from "react-icons/lu";
import { useChildren } from "../../../hooks/use-children";
import { useCreateTradeIn } from "../../../hooks/use-tradeIn";
import { ageFromBirthDate } from "../../../lib/format";
import { getErrorMessage } from "../../../lib/errors";
import { CATEGORY_OPTIONS, COLOR_OPTIONS, CONDITION_OPTIONS, SIZE_OPTIONS } from "../../../lib/labels";
import { toast } from "../../../Store/toast-store";
import { clothingSizeLabel } from "../../Account/shared/child-utils";
import {
  CONDITION_HINTS,
  IMAGE_TYPES,
  ITEM_TYPES,
  MAX_DESCRIPTION,
  MAX_IMAGES,
  buildDescription,
  checkImages,
} from "../sell-utils";

const EMPTY = { childId: null, type: "", brand: "", category: "", color: "", size: "", condition: "", notes: "" };

const GENDER_CATEGORY = { girl: "girls", boy: "boys" };

const selectClass =
  "h-11 w-full cursor-pointer rounded-xl border border-sand-line bg-cream px-3 text-sm focus:border-olive focus:outline-none";

function StepTitle({ number, title, hint }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-title flex items-center gap-2 text-xl font-bold text-olive">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-sand-line bg-cream text-xs font-bold text-olive">
          {String(number).padStart(2, "0")}
        </span>
        {title}
      </h2>
      {hint && <span className="rounded-full bg-peach/50 px-3 py-1 text-[11px] font-bold text-peach-ink">{hint}</span>}
    </div>
  );
}

function ItemDetails({ onSubmitted }) {
  const childrenQuery = useChildren();
  const createTradeIn = useCreateTradeIn();
  const children = Array.isArray(childrenQuery.data) ? childrenQuery.data : [];

  const [form, setForm] = useState(EMPTY);
  const [images, setImages] = useState([]); // [{ id, file, url }]
  const [imageProblems, setImageProblems] = useState([]);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const fileInput = useRef(null);
  const imagesRef = useRef(images);

  // Free the preview URLs when the page closes.
  useEffect(() => {
    imagesRef.current = images;
  }, [images]);
  useEffect(() => () => imagesRef.current.forEach((img) => URL.revokeObjectURL(img.url)), []);

  const set = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const pickChild = (child) => {
    if (form.childId === child.id) {
      set("childId", null);
      return;
    }
    const prefSize = child.stylePrefs?.clothingSize;
    setForm((prev) => ({
      ...prev,
      childId: child.id,
      size: prev.size || (SIZE_OPTIONS.some((o) => o.value === prefSize) ? prefSize : ""),
      category: prev.category || GENDER_CATEGORY[child.stylePrefs?.gender] || "",
    }));
    setErrors((prev) => ({ ...prev, size: undefined }));
  };

  const addFiles = (fileList) => {
    const { accepted, problems } = checkImages(Array.from(fileList ?? []), images.length);
    setImageProblems(problems);
    if (accepted.length) {
      setImages((prev) => [
        ...prev,
        ...accepted.map((file, i) => ({ id: `${Date.now()}-${i}-${file.name}`, file, url: URL.createObjectURL(file) })),
      ]);
      setErrors((prev) => ({ ...prev, images: undefined }));
    }
    if (fileInput.current) fileInput.current.value = "";
  };

  const removeImage = (id) => {
    const target = images.find((img) => img.id === id);
    if (target) URL.revokeObjectURL(target.url);
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const validate = () => {
    const next = {};
    if (!form.type) next.type = "اختاري نوع القطعة.";
    if (!form.size) next.size = "اختاري المقاس.";
    if (!form.condition) next.condition = "اختاري حالة القطعة.";
    if (form.notes.length > 700) next.notes = "الوصف طويل جداً.";
    if (images.length === 0) next.images = "أضيفي صورة واحدة على الأقل للقطعة.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    setFormError("");
    if (!validate()) return;
    const child = children.find((c) => c.id === form.childId);
    const typeLabel = ITEM_TYPES.find((t) => t.value === form.type)?.label;
    try {
      const created = await createTradeIn.mutateAsync({
        description: buildDescription({ typeLabel, childName: child?.name, notes: form.notes }),
        size: form.size,
        condition: form.condition,
        brand: form.brand,
        category: form.category,
        color: form.color,
        images: images.map((img) => img.file),
      });
      images.forEach((img) => URL.revokeObjectURL(img.url));
      setImages([]);
      setForm(EMPTY);
      setImageProblems([]);
      toast.success("تم إرسال طلب البيع، وسنراجعه خلال 24 ساعة");
      onSubmitted?.(created);
    } catch (err) {
      setFormError(getErrorMessage(err, "تعذر إرسال الطلب، حاولي مرة أخرى."));
    }
  };

  const descriptionPreview = buildDescription({
    typeLabel: ITEM_TYPES.find((t) => t.value === form.type)?.label,
    childName: children.find((c) => c.id === form.childId)?.name,
    notes: form.notes,
  });

  return (
    <form onSubmit={submit} noValidate className="rounded-[24px] border border-sand-line bg-sand-deep/60 p-5 sm:p-7">
      <StepTitle number={1} title="تفاصيل القطعة" hint="الحقول المميزة بـ * مطلوبة" />

      {children.length > 0 && (
        <fieldset className="mb-5">
          <legend className="mb-2 text-sm font-bold text-ink">لمن هذه القطعة؟ (اختيار سريع من ملفات أطفالك)</legend>
          <div className="flex flex-wrap gap-2">
            {children.map((child) => {
              const selected = form.childId === child.id;
              return (
                <button
                  key={child.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => pickChild(child)}
                  className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-colors ${
                    selected ? "border-olive bg-olive text-white" : "border-sand-line bg-cream text-ink hover:bg-white"
                  }`}
                >
                  <LuSmile className="h-4 w-4" aria-hidden="true" />
                  {child.name} ({ageFromBirthDate(child.birthDate)})
                  {child.stylePrefs?.clothingSize && !selected && (
                    <span className="text-stone">· مقاس {clothingSizeLabel(child)}</span>
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <fieldset className="mb-5">
        <legend className="mb-2 text-sm font-bold text-ink">نوع القطعة *</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {ITEM_TYPES.map((type) => {
            const selected = form.type === type.value;
            return (
              <button
                key={type.value}
                type="button"
                aria-pressed={selected}
                onClick={() => set("type", type.value)}
                className={`h-14 cursor-pointer rounded-2xl border text-sm font-bold transition-colors ${
                  selected ? "border-olive bg-white text-olive ring-2 ring-olive/30" : "border-sand-line bg-cream text-ink hover:bg-white"
                }`}
              >
                {type.label}
              </button>
            );
          })}
        </div>
        {errors.type && <p className="mt-1 text-xs font-bold text-rose-ink">{errors.type}</p>}
      </fieldset>

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sell-brand" className="mb-1.5 block text-sm font-bold text-ink">الماركة</label>
          <input
            id="sell-brand"
            value={form.brand}
            maxLength={60}
            onChange={(e) => set("brand", e.target.value)}
            placeholder="مثال: Carter's, Zara Kids, H&M"
            className="h-11 w-full rounded-xl border border-sand-line bg-cream px-3 text-sm focus:border-olive focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="sell-size" className="mb-1.5 block text-sm font-bold text-ink">المقاس / العمر *</label>
          <select
            id="sell-size"
            value={form.size}
            onChange={(e) => set("size", e.target.value)}
            aria-invalid={Boolean(errors.size)}
            className={`h-11 w-full rounded-xl border bg-cream px-3 text-sm focus:outline-none ${
              errors.size ? "border-rose-ink" : "border-sand-line focus:border-olive"
            }`}
          >
            <option value="">اختاري المقاس</option>
            {SIZE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          {errors.size && <p className="mt-1 text-xs font-bold text-rose-ink">{errors.size}</p>}
        </div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sell-category" className="mb-1.5 block text-sm font-bold text-ink">القسم</label>
          <select id="sell-category" value={form.category} onChange={(e) => set("category", e.target.value)} className={selectClass}>
            <option value="">اختاري القسم</option>
            {CATEGORY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="sell-color" className="mb-1.5 block text-sm font-bold text-ink">اللون</label>
          <select id="sell-color" value={form.color} onChange={(e) => set("color", e.target.value)} className={selectClass}>
            <option value="">اختاري اللون</option>
            {COLOR_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className="mb-5">
        <legend className="mb-2 text-sm font-bold text-ink">حالة القطعة *</legend>
        <div role="radiogroup" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CONDITION_OPTIONS.map((o) => {
            const selected = form.condition === o.value;
            return (
              <button
                key={o.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => set("condition", o.value)}
                className={`cursor-pointer rounded-2xl border p-4 text-right transition-colors ${
                  selected ? "border-olive bg-white ring-2 ring-olive/30" : "border-sand-line bg-cream hover:bg-white"
                }`}
              >
                <span className="mb-1 flex items-center gap-2 text-sm font-bold text-ink">
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                      selected ? "border-olive bg-olive text-white" : "border-stone"
                    }`}
                    aria-hidden="true"
                  >
                    {selected && <LuCheck className="h-3 w-3" />}
                  </span>
                  {o.label}
                </span>
                <span className="block text-xs text-stone">{CONDITION_HINTS[o.value]}</span>
              </button>
            );
          })}
        </div>
        {errors.condition && <p className="mt-1 text-xs font-bold text-rose-ink">{errors.condition}</p>}
      </fieldset>

      <div className="mb-8">
        <label htmlFor="sell-notes" className="mb-1.5 block text-sm font-bold text-ink">ملاحظات إضافية</label>
        <textarea
          id="sell-notes"
          rows={3}
          value={form.notes}
          maxLength={700}
          onChange={(e) => set("notes", e.target.value)}
          placeholder="مثال: لُبست مرتين فقط، قطن عضوي، بدون أي بقع"
          className="w-full rounded-xl border border-sand-line bg-cream px-3 py-2 text-sm focus:border-olive focus:outline-none"
        />
        <p className="mt-1 text-[11px] text-stone">
          {descriptionPreview.length}/{MAX_DESCRIPTION} حرفاً في الوصف المرسل
        </p>
      </div>

      <StepTitle number={2} title="صور القطعة" hint={`من 1 إلى ${MAX_IMAGES} صور، 5 ميغابايت للصورة`} />
      <div className="mb-2 grid grid-cols-2 gap-3 sm:grid-cols-3" data-testid="sell-previews">
        {images.map((img, index) => (
          <figure key={img.id} className="relative overflow-hidden rounded-2xl border border-sand-line bg-white">
            <img src={img.url} alt={`صورة القطعة ${index + 1}`} className="h-36 w-full object-cover" />
            <figcaption className="truncate px-2 py-1 text-[11px] text-stone">{img.file.name}</figcaption>
            <button
              type="button"
              onClick={() => removeImage(img.id)}
              aria-label={`حذف الصورة ${index + 1}`}
              className="absolute top-2 left-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-ink/70 text-white hover:bg-rose-ink"
            >
              <LuX className="h-4 w-4" aria-hidden="true" />
            </button>
          </figure>
        ))}
        {images.length < MAX_IMAGES && (
          <label
            htmlFor="sell-images"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              addFiles(e.dataTransfer.files);
            }}
            className={`flex h-36 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed bg-cream text-center hover:bg-white ${
              errors.images ? "border-rose-ink" : "border-sand-line"
            }`}
          >
            {images.length === 0 ? <LuCamera className="h-6 w-6 text-olive" aria-hidden="true" /> : <LuImagePlus className="h-6 w-6 text-olive" aria-hidden="true" />}
            <span className="text-sm font-bold text-ink">{images.length === 0 ? "صورة أمامية" : "أضيفي صورة أخرى"}</span>
            <span className="px-2 text-[11px] text-stone">الخلفية وبطاقة الماركة والمقاس تساعد في تقييم أسرع</span>
          </label>
        )}
      </div>
      <input
        ref={fileInput}
        id="sell-images"
        type="file"
        accept={IMAGE_TYPES.join(",")}
        multiple
        onChange={(e) => addFiles(e.target.files)}
        className="sr-only"
      />
      {errors.images && <p className="text-xs font-bold text-rose-ink">{errors.images}</p>}
      {imageProblems.map((problem) => (
        <p key={problem} className="text-xs font-bold text-rose-ink">{problem}</p>
      ))}

      <div className="mt-8">
        <StepTitle number={3} title="طريقة استلام الرصيد" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="relative rounded-2xl border-2 border-olive bg-white p-5">
            <span className="absolute top-3 left-3 rounded-full bg-olive px-2.5 py-0.5 text-[10px] font-bold text-white">المعتمد</span>
            <LuWallet className="mb-2 h-6 w-6 text-olive" aria-hidden="true" />
            <p className="mb-1 text-sm font-bold text-ink">إيداع في محفظة شرنقة</p>
            <p className="text-xs leading-relaxed text-stone">يُضاف الرصيد فور قبول القطعة، لشراء مقاسات أكبر أو الاشتراك في الصناديق الشهرية.</p>
          </div>
          <div aria-disabled="true" className="relative rounded-2xl border border-sand-line bg-cream p-5 opacity-60">
            <span className="absolute top-3 left-3 rounded-full bg-sand-deep px-2.5 py-0.5 text-[10px] font-bold text-olive">قريباً</span>
            <LuBanknote className="mb-2 h-6 w-6 text-stone" aria-hidden="true" />
            <p className="mb-1 text-sm font-bold text-stone">استلام نقدي عند الفحص</p>
            <p className="text-xs leading-relaxed text-stone">غير متاح حالياً.</p>
          </div>
        </div>
      </div>

      {formError && (
        <p role="alert" className="mt-6 rounded-xl border border-rose bg-rose-soft px-3 py-2 text-xs font-bold text-rose-ink">
          {formError}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={createTradeIn.isPending}
          className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-olive px-8 text-sm font-bold text-white transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          {createTradeIn.isPending ? "جاري إرسال الطلب..." : "إرسال الطلب للفحص والتقييم"}
          {!createTradeIn.isPending && <LuArrowLeft className="h-4 w-4" aria-hidden="true" />}
        </button>
        <Link to="/account?tab=tradeIns#orders" className="text-xs font-bold text-olive underline">
          طلباتي السابقة في حسابي
        </Link>
      </div>
    </form>
  );
}

export default ItemDetails;
