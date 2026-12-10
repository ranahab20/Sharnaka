import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  LuArrowLeft,
  LuArrowRight,
  LuBaby,
  LuCalendar,
  LuCircleCheck,
  LuHeart,
  LuLeaf,
  LuRuler,
  LuSmile,
  LuUser,
} from "react-icons/lu";
import Button from "../../components/Button";
import Spinner from "../../components/Spinner";
import ErrorState from "../../components/ErrorState";
import { useAddChild, useChild, useUpdateChild } from "../../hooks/use-children";
import { ageFromBirthDate, toISODate } from "../../lib/format";
import { COLOR_OPTIONS, SIZE_LABELS, SIZE_OPTIONS } from "../../lib/labels";
import { getErrorMessage } from "../../lib/errors";
import { toast } from "../../Store/toast-store";
import {
  GENDER_OPTIONS,
  SHOE_SIZES,
  STYLE_OPTIONS,
  prefsOf,
  suggestedSizeFromBirthDate,
} from "../Account/shared/child-utils";

// Safe in-app return path from ?next= (used by the subscription flow).
function safeNext(value) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

function withChildId(path, childId) {
  if (!childId) return path;
  const [base, query = ""] = path.split("?");
  const params = new URLSearchParams(query);
  params.set("childId", String(childId));
  return `${base}?${params.toString()}`;
}

// /addchild (create) and /addchild?id=N (edit).
function AddChild() {
  const [params] = useSearchParams();
  const childId = params.get("id");
  const next = safeNext(params.get("next"));
  const childQuery = useChild(childId);

  return (
    <div className="bg-bg2 py-10">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        {childId && childQuery.isLoading && <Spinner fullPage label="جاري تحميل ملف الطفل..." showLabel />}
        {childId && childQuery.isError && (
          <ErrorState error={childQuery.error} onRetry={childQuery.refetch} title="تعذر تحميل ملف الطفل" />
        )}
        {(!childId || childQuery.data) && (
          <ChildForm key={childQuery.data?.id ?? "new"} child={childQuery.data ?? null} next={next} />
        )}
      </div>
    </div>
  );
}

function initialState(child) {
  const prefs = prefsOf(child);
  return {
    name: child?.name ?? "",
    birthDate: child?.birthDate ? toISODate(child.birthDate) : "",
    gender: prefs.gender === "girl" || prefs.gender === "boy" ? prefs.gender : "",
    height: child?.height != null ? String(child.height) : "",
    weight: prefs.weight != null ? String(prefs.weight) : "",
    shoeSize: prefs.shoeSize != null ? Number(prefs.shoeSize) : null,
    clothingSize: prefs.clothingSize ?? "",
    sensitiveSkin: Boolean(prefs.sensitiveSkin),
    styles: Array.isArray(prefs.styles) ? prefs.styles : [],
    colors: Array.isArray(prefs.colors) ? prefs.colors : [],
  };
}

function validate(form) {
  const errors = {};
  const today = toISODate(new Date());
  if (!form.name.trim()) errors.name = "يرجى إدخال اسم الطفل.";
  else if (form.name.trim().length > 100) errors.name = "الاسم طويل جداً.";

  if (!form.birthDate) errors.birthDate = "يرجى إدخال تاريخ الميلاد.";
  else if (form.birthDate > today) errors.birthDate = "تاريخ الميلاد لا يمكن أن يكون في المستقبل.";
  else if (new Date(form.birthDate).getFullYear() < new Date().getFullYear() - 16)
    errors.birthDate = "نخدم الأطفال حتى عمر 16 سنة.";

  if (!form.gender) errors.gender = "يرجى اختيار الجنس.";

  const height = Number(form.height);
  if (!form.height) errors.height = "يرجى إدخال الطول.";
  else if (!Number.isFinite(height) || height < 30 || height > 200) errors.height = "أدخلي طولاً بين 30 و200 سم.";

  if (form.weight) {
    const weight = Number(form.weight);
    if (!Number.isFinite(weight) || weight < 1 || weight > 100) errors.weight = "أدخلي وزناً بين 1 و100 كغ.";
  }
  return errors;
}

function ChildForm({ child, next }) {
  const navigate = useNavigate();
  const isEdit = Boolean(child);
  const [form, setForm] = useState(() => initialState(child));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const addChild = useAddChild();
  const updateChild = useUpdateChild();
  const saving = addChild.isPending || updateChild.isPending;

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const toggleIn = (key, value) =>
    set(key, form[key].includes(value) ? form[key].filter((v) => v !== value) : [...form[key], value]);

  const suggestedSize = suggestedSizeFromBirthDate(form.birthDate);
  const effectiveSize = form.clothingSize || suggestedSize;

  const submit = (event) => {
    event.preventDefault();
    setServerError("");
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      document.getElementById(`child-${Object.keys(nextErrors)[0]}`)?.focus();
      return;
    }

    // Keep any stylePrefs keys this form does not know about.
    const stylePrefs = {
      ...prefsOf(child),
      gender: form.gender,
      styles: form.styles,
      colors: form.colors,
      sensitiveSkin: form.sensitiveSkin,
      clothingSize: effectiveSize || undefined,
      shoeSize: form.shoeSize ?? undefined,
      weight: form.weight ? Number(form.weight) : undefined,
      measuredAt: toISODate(new Date()),
    };
    Object.keys(stylePrefs).forEach((key) => stylePrefs[key] === undefined && delete stylePrefs[key]);

    const payload = {
      name: form.name.trim(),
      birthDate: form.birthDate,
      height: Number(form.height),
      stylePrefs,
    };

    const onError = (err) => setServerError(getErrorMessage(err, "تعذر حفظ ملف الطفل."));

    if (isEdit) {
      updateChild.mutate(
        { childId: child.id, childData: payload },
        {
          onSuccess: () => {
            toast.success(`تم تحديث ملف ${payload.name}`);
            navigate(next ?? "/account");
          },
          onError,
        },
      );
    } else {
      addChild.mutate(payload, {
        onSuccess: (created) => {
          toast.success(`تم إنشاء ملف ${payload.name}`);
          navigate(next ? withChildId(next, created?.id) : "/account");
        },
        onError,
      });
    }
  };

  const inputClass = (key) =>
    `h-12 w-full rounded-xl border bg-white px-4 text-sm font-medium text-ink focus:outline-none ${
      errors[key] ? "border-rose-ink bg-[#fff7f5] dark:bg-rose-soft" : "border-sand-line focus:border-olive"
    }`;

  const fieldError = (name) =>
    errors[name] ? (
      <p id={`child-${name}-error`} className="mt-1.5 text-xs font-bold text-rose-ink">
        {errors[name]}
      </p>
    ) : null;

  const displayName = form.name.trim() || "طفلك";
  const age = form.birthDate ? ageFromBirthDate(form.birthDate) : null;

  return (
    <>
      <div className="mb-8 space-y-3">
        {next && (
          <span className="inline-flex rounded-full bg-olive px-3 py-1 text-xs font-bold text-white">
            الخطوة 2 من 3
          </span>
        )}
        <h1 className="font-title text-3xl font-bold text-olive sm:text-4xl">
          {isEdit ? `تعديل ملف ${child.name}` : "أنشئي ملف طفلك"}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-stone sm:text-base">
          نحن نستخدم هذه التفاصيل لنقترح المقاسات المثالية ونضمن أن كل صندوق يناسب نمو {displayName} بدقة وعناية.
        </p>
        <span className="inline-flex items-center gap-2 rounded-full border border-sand-line bg-white px-3 py-1.5 text-xs font-bold text-olive">
          <LuLeaf className="h-4 w-4" aria-hidden="true" />
          مقاسات دقيقة تعني أقصى درجات الاستدامة والراحة
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={submit}
          noValidate
          className="space-y-6 rounded-[28px] border border-sand-line bg-sand-deep/70 p-5 sm:p-8 lg:col-span-8"
        >
          {serverError && (
            <div role="alert" className="rounded-xl border border-rose bg-rose-soft px-4 py-3 text-sm font-bold text-rose-ink">
              {serverError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="child-name" className="mb-2 block text-sm font-bold text-ink">
                اسم الطفل
              </label>
              <div className="relative">
                <input
                  id="child-name"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="مثال: زين"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "child-name-error" : undefined}
                  className={`${inputClass("name")} pl-11`}
                />
                <LuUser className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-olive" />
              </div>
              {fieldError("name")}
            </div>

            <div>
              <label htmlFor="child-birthDate" className="mb-2 block text-sm font-bold text-ink">
                تاريخ الميلاد
              </label>
              <div className="relative">
                <input
                  id="child-birthDate"
                  type="date"
                  max={toISODate(new Date())}
                  value={form.birthDate}
                  onChange={(e) => set("birthDate", e.target.value)}
                  aria-invalid={Boolean(errors.birthDate)}
                  aria-describedby={errors.birthDate ? "child-birthDate-error" : undefined}
                  className={inputClass("birthDate")}
                />
              </div>
              {age && !errors.birthDate && <p className="mt-1.5 text-xs text-stone">العمر الحالي: {age}</p>}
              {fieldError("birthDate")}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <fieldset>
              <legend id="child-gender" tabIndex={-1} className="mb-2 block text-sm font-bold text-ink">
                الجنس
              </legend>
              <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-labelledby="child-gender">
                {GENDER_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={form.gender === option.value}
                    onClick={() => set("gender", option.value)}
                    className={`h-12 cursor-pointer rounded-xl border text-sm font-bold transition-colors ${
                      form.gender === option.value
                        ? "border-olive bg-olive text-white"
                        : "border-sand-line bg-white text-olive hover:bg-cream"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              {fieldError("gender")}
            </fieldset>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-sand-line bg-white px-4 py-3 sm:mt-7">
              <span>
                <span className="block text-sm font-bold text-ink">بشرة حساسة</span>
                <span className="block text-xs text-stone">نختار أقمشة قطنية عضوية 100% خالية من المعالجات</span>
              </span>
              <input
                type="checkbox"
                checked={form.sensitiveSkin}
                onChange={(e) => set("sensitiveSkin", e.target.checked)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="relative h-7 w-12 shrink-0 rounded-full bg-sand-line transition-colors peer-checked:bg-olive after:absolute after:top-1 after:right-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:after:right-6 peer-focus-visible:ring-2 peer-focus-visible:ring-olive"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="child-height" className="mb-2 block text-sm font-bold text-ink">
                الطول (سم)
              </label>
              <div className="relative">
                <input
                  id="child-height"
                  type="number"
                  inputMode="decimal"
                  min="30"
                  max="200"
                  step="0.5"
                  dir="ltr"
                  value={form.height}
                  onChange={(e) => set("height", e.target.value)}
                  placeholder="92"
                  aria-invalid={Boolean(errors.height)}
                  aria-describedby={errors.height ? "child-height-error" : undefined}
                  className={`${inputClass("height")} pr-12 text-left`}
                />
                <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-sm text-stone">سم</span>
              </div>
              {fieldError("height")}
            </div>

            <div>
              <label htmlFor="child-weight" className="mb-2 block text-sm font-bold text-ink">
                الوزن (كغ) <span className="font-medium text-stone">(اختياري)</span>
              </label>
              <div className="relative">
                <input
                  id="child-weight"
                  type="number"
                  inputMode="decimal"
                  min="1"
                  max="100"
                  step="0.1"
                  dir="ltr"
                  value={form.weight}
                  onChange={(e) => set("weight", e.target.value)}
                  placeholder="12.8"
                  aria-invalid={Boolean(errors.weight)}
                  className={`${inputClass("weight")} pr-12 text-left`}
                />
                <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-sm text-stone">كغ</span>
              </div>
              {fieldError("weight")}
            </div>
          </div>

          <div>
            <label htmlFor="child-clothingSize" className="mb-2 block text-sm font-bold text-ink">
              مقاس الملابس الحالي
            </label>
            <select
              id="child-clothingSize"
              value={form.clothingSize}
              onChange={(e) => set("clothingSize", e.target.value)}
              className={inputClass("clothingSize")}
            >
              <option value="">
                {suggestedSize ? `حسب العمر (${SIZE_LABELS[suggestedSize]})` : "اختاري المقاس"}
              </option>
              {SIZE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <fieldset>
            <legend className="mb-2 block text-sm font-bold text-ink">
              مقاس الحذاء المفضّل <span className="font-medium text-stone">(EU، اختياري)</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {SHOE_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  aria-pressed={form.shoeSize === size}
                  onClick={() => set("shoeSize", form.shoeSize === size ? null : size)}
                  className={`h-11 min-w-16 cursor-pointer rounded-xl border px-3 text-sm font-bold transition-colors ${
                    form.shoeSize === size
                      ? "border-olive bg-olive text-white"
                      : "border-sand-line bg-white text-olive hover:bg-cream"
                  }`}
                >
                  EU {size}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 block text-sm font-bold text-ink">الأسلوب المفضّل (يمكن اختيار أكثر من نمط)</legend>
            <div className="flex flex-wrap gap-2">
              {STYLE_OPTIONS.map((option) => {
                const active = form.styles.includes(option.value);
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleIn("styles", option.value)}
                    className={`h-11 cursor-pointer rounded-xl border px-4 text-sm font-bold transition-colors ${
                      active ? "border-olive bg-olive text-white" : "border-sand-line bg-white text-olive hover:bg-cream"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 block text-sm font-bold text-ink">الألوان المفضّلة</legend>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((option) => {
                const active = form.colors.includes(option.value);
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleIn("colors", option.value)}
                    className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-3 text-xs font-bold transition-colors ${
                      active ? "border-olive bg-olive text-white" : "border-sand-line bg-white text-olive hover:bg-cream"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 rounded-full border border-black/10"
                      style={{ background: option.swatch }}
                    />
                    {option.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand-line pt-6">
            <Link
              to={next ?? "/account"}
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-sand-line bg-white px-5 text-sm font-bold text-olive hover:bg-cream"
            >
              <LuArrowRight className="h-4 w-4" aria-hidden="true" />
              رجوع
            </Link>
            <Button type="submit" disabled={saving} className="flex h-12 items-center gap-2 px-6 text-sm font-bold">
              {saving ? "جاري الحفظ..." : isEdit ? "حفظ التعديلات" : next ? "حفظ ومتابعة للدفع" : "حفظ ملف الطفل"}
              <LuArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </form>

        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-[28px] border border-sand-line bg-sand/50 p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-olive text-white">
                <LuSmile className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold text-stone">ملخص ملف {displayName}</p>
                <p className="font-title text-xl font-bold text-olive">
                  {displayName}
                  {age ? `، ${age}` : ""}
                </p>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl bg-white/70 p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-olive">
                <LuCircleCheck className="h-4 w-4" aria-hidden="true" />
                المقاس المعتمد
              </p>
              <p className="font-title text-lg font-bold text-ink">
                {effectiveSize ? SIZE_LABELS[effectiveSize] : "أدخلي تاريخ الميلاد"}
              </p>
              <ul className="space-y-1.5 text-xs text-stone">
                <li className="flex items-center gap-2">
                  <LuRuler className="h-3.5 w-3.5" aria-hidden="true" />
                  الطول: {form.height ? `${form.height} سم` : "—"}
                </li>
                <li className="flex items-center gap-2">
                  <LuBaby className="h-3.5 w-3.5" aria-hidden="true" />
                  الوزن: {form.weight ? `${form.weight} كغ` : "—"}
                </li>
                <li className="flex items-center gap-2">
                  <LuCalendar className="h-3.5 w-3.5" aria-hidden="true" />
                  الحذاء: {form.shoeSize ? `EU ${form.shoeSize}` : "—"}
                </li>
              </ul>
            </div>

            <p className="mt-5 flex gap-2 text-xs leading-relaxed text-stone">
              <LuHeart className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" aria-hidden="true" />
              في شرنقة ندرك تماماً سرعة نمو الأطفال. جميع القطع تخضع لـ 15 مرحلة تعقيم وفحص جودة لضمان أمان بشرة طفلك.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}

export default AddChild;
