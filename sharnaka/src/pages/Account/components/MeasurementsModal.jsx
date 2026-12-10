import { useState } from "react";
import { LuCalendar, LuHistory, LuMinus, LuPlus, LuSparkles } from "react-icons/lu";
import Modal from "../../../components/admin/Modal";
import Button from "../../../components/Button";
import { useUpdateChild } from "../../../hooks/use-children";
import { formatDate, toISODate } from "../../../lib/format";
import { SIZE_LABELS, SIZE_OPTIONS } from "../../../lib/labels";
import { getErrorMessage } from "../../../lib/errors";
import { toast } from "../../../Store/toast-store";
import { SHOE_SIZES, prefsOf, suggestedSizeFromBirthDate } from "../shared/child-utils";

const NOTE_OPTIONS = ["لاحظت ضيقاً في منطقة الخصر", "الطفل يمر بطفرة نمو", "الأكمام أصبحت قصيرة"];

function round(value, step) {
  return Math.round(value / step) * step;
}

// "تحديث قياسات الطفل": height, weight, shoe size and size, merged into stylePrefs.
function MeasurementsModal({ child, onClose }) {
  const prefs = prefsOf(child);
  const updateChild = useUpdateChild();
  const [height, setHeight] = useState(Number(child.height) || 80);
  const [weight, setWeight] = useState(Number(prefs.weight) || 12);
  const [shoeSize, setShoeSize] = useState(prefs.shoeSize ? Number(prefs.shoeSize) : null);
  const [clothingSize, setClothingSize] = useState(prefs.clothingSize ?? suggestedSizeFromBirthDate(child.birthDate));
  const [measuredAt, setMeasuredAt] = useState(toISODate(new Date()));
  const [notes, setNotes] = useState(Array.isArray(prefs.notes) ? prefs.notes : []);
  const [error, setError] = useState("");

  const heightDelta = round(height - Number(child.height || 0), 0.1);
  const weightDelta = prefs.weight ? round(weight - Number(prefs.weight), 0.1) : null;

  const save = () => {
    setError("");
    if (!(height >= 30 && height <= 200)) {
      setError("أدخلي طولاً بين 30 و200 سم.");
      return;
    }
    if (!(weight >= 1 && weight <= 100)) {
      setError("أدخلي وزناً بين 1 و100 كغ.");
      return;
    }
    // A PATCH replaces stylePrefs whole, so keep every existing key (gender, styles, colors, ...).
    const stylePrefs = { ...prefs, weight, measuredAt, notes, clothingSize };
    if (shoeSize) stylePrefs.shoeSize = shoeSize;
    else delete stylePrefs.shoeSize;
    updateChild.mutate(
      { childId: child.id, childData: { height, stylePrefs } },
      {
        onSuccess: () => {
          toast.success(`تم تحديث قياسات ${child.name}`);
          onClose();
        },
        onError: (err) => setError(getErrorMessage(err, "تعذر حفظ القياسات.")),
      },
    );
  };

  const stepper = (label, value, setValue, step, unit, delta, id) => (
    <div className="rounded-2xl border border-sand-line bg-sand-deep/50 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-bold text-ink">
          {label}
        </label>
        {delta !== null && delta !== 0 && (
          <span className="rounded-full border border-sand-line bg-white px-2 py-0.5 text-[10px] font-bold text-stone" dir="ltr">
            {delta > 0 ? "+" : ""}
            {delta} {unit}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`زيادة ${label}`}
          onClick={() => setValue((v) => round(v + step, step))}
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-olive text-white"
        >
          <LuPlus className="h-4 w-4" />
        </button>
        <input
          id={id}
          type="number"
          step={step}
          dir="ltr"
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          className="h-10 min-w-0 flex-1 rounded-xl border border-sand-line bg-white text-center text-lg font-bold text-ink focus:border-olive focus:outline-none"
        />
        <span className="text-sm text-stone">{unit}</span>
        <button
          type="button"
          aria-label={`إنقاص ${label}`}
          onClick={() => setValue((v) => Math.max(0, round(v - step, step)))}
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-olive text-white"
        >
          <LuMinus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  return (
    <Modal
      open
      onClose={onClose}
      busy={updateChild.isPending}
      size="lg"
      title={`تحديث قياسات ${child.name}`}
      footer={
        <>
          <Button onClick={save} disabled={updateChild.isPending} className="h-11 px-6 text-sm font-bold">
            {updateChild.isPending ? "جاري الحفظ..." : "حفظ وتحديث القياسات"}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={updateChild.isPending} className="h-11 px-6 text-sm font-bold">
            إلغاء
          </Button>
        </>
      }
    >
      <p className="mb-4 text-sm text-stone">أدخلي القياسات الجديدة لنقوم بتحديث توصيات المقاس وصندوق الملابس القادم تلقائياً.</p>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream px-4 py-2.5 text-xs text-stone">
        <span className="flex items-center gap-1.5">
          <LuHistory className="h-4 w-4" aria-hidden="true" />
          آخر تحديث: {formatDate(prefs.measuredAt ?? child.updatedAt)}
        </span>
        <span>
          الطول {child.height} سم
          {prefs.weight ? ` · الوزن ${prefs.weight} كغ` : ""}
          {prefs.shoeSize ? ` · الحذاء EU ${prefs.shoeSize}` : ""}
        </span>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-xl border border-rose bg-[#fff2f0] px-3 py-2 text-sm font-bold text-rose-ink">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {stepper("الطول الجديد", height, setHeight, 0.5, "سم", heightDelta, "measure-height")}
        {stepper("الوزن الجديد", weight, setWeight, 0.1, "كغ", weightDelta, "measure-weight")}

        <div className="rounded-2xl border border-sand-line bg-sand-deep/50 p-4">
          <label htmlFor="measure-date" className="mb-3 flex items-center gap-1.5 text-sm font-bold text-ink">
            <LuCalendar className="h-4 w-4" aria-hidden="true" />
            تاريخ القياس
          </label>
          <input
            id="measure-date"
            type="date"
            max={toISODate(new Date())}
            value={measuredAt}
            onChange={(e) => setMeasuredAt(e.target.value)}
            className="h-10 w-full rounded-xl border border-sand-line bg-white px-3 text-sm focus:border-olive focus:outline-none"
          />
        </div>

        <div className="rounded-2xl border border-sand-line bg-sand-deep/50 p-4">
          <p className="mb-3 text-sm font-bold text-ink">مقاس الحذاء (اختياري)</p>
          <div className="flex flex-wrap gap-1.5">
            {SHOE_SIZES.filter((size) => !shoeSize || Math.abs(size - shoeSize) <= 3).slice(0, 8).map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={shoeSize === size}
                onClick={() => setShoeSize(shoeSize === size ? null : size)}
                className={`h-9 min-w-11 cursor-pointer rounded-lg border px-2 text-xs font-bold ${
                  shoeSize === size ? "border-olive bg-olive text-white" : "border-sand-line bg-white text-olive"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-2xl bg-cream p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-olive text-white">
          <LuSparkles className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="flex-1">
          <label htmlFor="measure-size" className="text-sm font-bold text-ink">
            المقاس المعتمد للصندوق القادم
          </label>
          <select
            id="measure-size"
            value={clothingSize}
            onChange={(e) => setClothingSize(e.target.value)}
            className="mt-2 h-10 w-full rounded-xl border border-sand-line bg-white px-3 text-sm focus:border-olive focus:outline-none"
          >
            {SIZE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-stone">
            المقترح حسب العمر: {SIZE_LABELS[suggestedSizeFromBirthDate(child.birthDate)] ?? "—"}
          </p>
        </div>
      </div>

      <fieldset className="mt-5">
        <legend className="mb-2 text-sm font-bold text-ink">ملاحظات إضافية (اختياري)</legend>
        <div className="flex flex-wrap gap-2">
          {NOTE_OPTIONS.map((note) => {
            const active = notes.includes(note);
            return (
              <button
                key={note}
                type="button"
                aria-pressed={active}
                onClick={() => setNotes(active ? notes.filter((n) => n !== note) : [...notes, note])}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold ${
                  active ? "border-olive bg-olive text-white" : "border-sand-line bg-white text-olive"
                }`}
              >
                {note}
              </button>
            );
          })}
        </div>
      </fieldset>
    </Modal>
  );
}

export default MeasurementsModal;
