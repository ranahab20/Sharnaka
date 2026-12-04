import React, { useEffect, useMemo, useState } from "react";
import {
  LuX,
  LuRuler,
  LuScale,
  LuFootprints,
  LuCalendar,
  LuSparkles,
  LuCheck,
  LuPlus,
  LuMinus,
  LuHistory,
} from "react-icons/lu";
import Button from "../components/Button";

const SHOE_SIZES_EU = ["22", "23", "24", "25"];

const OPTIONAL_NOTES = [
  { id: "tight_waist", label: "لاحظت ضيقاً في منطقة الخصر" },
  { id: "growth_spurt", label: "الطفل يمر بطفرة نمو" },
  { id: "short_sleeves", label: "الأكمام أصبحت قصيرة" },
];

function formatDateInput(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return "2026-11-27";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return "11/27/2026";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  return `${Number(month)}/${Number(day)}/${year}`;
}

function getSmartSizeRecommendation(heightCm, weightKg, shoeSizeEu) {
  if (heightCm <= 74) {
    return {
      recommendedSize: "68-74 (6-9 أشهر)",
      compatibility: "متوافق تماماً مع الصندوق القادم",
    };
  }
  if (heightCm <= 86) {
    return {
      recommendedSize: "80-86 (12-18 شهراً)",
      compatibility: "متوافق تماماً مع الصندوق القادم",
    };
  }
  if (heightCm <= 98) {
    return {
      recommendedSize: "92-98 (2-3 سنوات)",
      compatibility:
        weightKg >= 13.5 || Number(shoeSizeEu) >= 24
          ? "ينصح بمراجعة مقاس الصندوق القادم"
          : "متوافق تماماً مع الصندوق القادم",
    };
  }
  return {
    recommendedSize: "104-110 (3-4 سنوات)",
    compatibility: "متوافق تماماً مع الصندوق القادم",
  };
}

function ChangeSizeModel({
  childName = "زين",
  lastUpdatedText = "آخر تحديث منذ 18 يوماً",
  previousMeasurements = {
    heightCm: 89,
    weightKg: 12.8,
    shoeSizeEu: "23",
  },
  initialValues = {
    heightCm: 90.5,
    weightKg: 13.1,
    shoeSizeEu: "23",
    measuredDate: "2026-11-27",
    selectedNotes: ["growth_spurt"],
  },
  onClose,
  onSaveMeasurements,
  children,
}) {
  const [heightCm, setHeightCm] = useState(
    Number(initialValues.heightCm ?? 90.5),
  );
  const [weightKg, setWeightKg] = useState(
    Number(initialValues.weightKg ?? 13.1),
  );
  const [shoeSizeEu, setShoeSizeEu] = useState(
    String(initialValues.shoeSizeEu ?? "23"),
  );
  const [measuredDate, setMeasuredDate] = useState(
    initialValues.measuredDate || "2026-11-27",
  );
  const [selectedNotes, setSelectedNotes] = useState(
    initialValues.selectedNotes || ["growth_spurt"],
  );
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const heightDiff = useMemo(() => {
    const diff = Number((heightCm - previousMeasurements.heightCm).toFixed(1));
    return diff >= 0 ? `+${diff} سم عن السابق` : `${diff} سم عن السابق`;
  }, [heightCm, previousMeasurements.heightCm]);

  const weightDiff = useMemo(() => {
    const diff = Number((weightKg - previousMeasurements.weightKg).toFixed(1));
    return diff >= 0 ? `+${diff} كغ عن السابق` : `${diff} كغ عن السابق`;
  }, [weightKg, previousMeasurements.weightKg]);

  const smartRecommendation = useMemo(
    () => getSmartSizeRecommendation(heightCm, weightKg, shoeSizeEu),
    [heightCm, weightKg, shoeSizeEu],
  );

  const adjustHeight = (delta) => {
    setHeightCm((prev) =>
      Number(Math.min(160, Math.max(45, prev + delta)).toFixed(1)),
    );
  };

  const adjustWeight = (delta) => {
    setWeightKg((prev) =>
      Number(Math.min(60, Math.max(2.5, prev + delta)).toFixed(1)),
    );
  };

  const handleSetToday = () => {
    setMeasuredDate(formatDateInput(new Date()));
  };

  const toggleNote = (noteId) => {
    setSelectedNotes((prev) =>
      prev.includes(noteId)
        ? prev.filter((item) => item !== noteId)
        : [...prev, noteId],
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSaveMeasurements?.({
        heightCm,
        weightKg,
        shoeSizeEu,
        measuredDate,
        notes: selectedNotes,
        recommendedSize: smartRecommendation.recommendedSize,
      });
      onClose?.();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div dir="rtl" className="relative min-h-screen w-full overflow-x-hidden">
      {/* Underlying Page (Blurred when passed as children) */}
      {children && (
        <div
          aria-hidden="true"
          className="pointer-events-none select-none blur-md brightness-95 saturate-75 transition-all"
        >
          {children}
        </div>
      )}

      {/* Full-Viewport Blurred Backdrop */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-size-title"
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c2e2a]/25 p-3 backdrop-blur-md sm:p-6"
      >
        {/* Modal Card */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="max-h-[94vh] w-full max-w-[740px] overflow-y-auto rounded-[28px] border border-border/90 bg-white p-5 text-right shadow-md sm:p-7"
        >
          {/* Top Header */}
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d6ede0] bg-[#eef8f2] text-[#1E8349]">
                <LuRuler className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h1
                  id="change-size-title"
                  className="font-title text-lg font-bold text-text sm:text-xl"
                >
                  تحديث قياسات {childName}
                </h1>
                <p className="text-xs font-medium text-muted">
                  أدخلي القياسات الجديدة لنقوم بتحديث توصيات المقاس وصندوق
                  الملابس القادم تلقائياً.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق النافذة"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-[#f2f6f4] hover:text-text"
            >
              <LuX className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Last Updated Bar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-[#f8faf9] px-3.5 py-2 text-[11px]">
            <div className="flex items-center gap-1.5 font-bold text-muted">
              <LuHistory
                className="h-3.5 w-3.5 text-[#1E8349]"
                aria-hidden="true"
              />
              <span>{lastUpdatedText}</span>
            </div>
            <div className="font-bold text-text/80">
              الطول {previousMeasurements.heightCm} سم • الوزن{" "}
              {previousMeasurements.weightKg} كغ • مقاس الحذاء{" "}
              {previousMeasurements.shoeSizeEu} EU
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            {/* Row 1: New Height & New Weight */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {/* New Height */}
              <div className="rounded-2xl border border-border/80 bg-white p-3.5">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#eef8f2] px-2 py-0.5 text-[10px] font-extrabold text-[#1E8349]">
                    {heightDiff}
                  </span>
                  <label className="flex items-center gap-1.5 text-xs font-extrabold text-text">
                    <span>الطول الجديد (سم)</span>
                    <LuRuler
                      className="h-3.5 w-3.5 text-[#1E8349]"
                      aria-hidden="true"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-[#f8faf9] px-2.5 py-1.5">
                  <button
                    type="button"
                    onClick={() => adjustHeight(-0.5)}
                    aria-label="إنقاص الطول"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white text-text shadow-2xs transition-colors hover:text-[#1E8349]"
                  >
                    <LuMinus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <div className="flex items-baseline gap-1">
                    <span className="font-title text-base font-extrabold text-text">
                      {heightCm}
                    </span>
                    <span className="text-[11px] font-bold text-muted">سم</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => adjustHeight(0.5)}
                    aria-label="زيادة الطول"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white text-text shadow-2xs transition-colors hover:text-[#1E8349]"
                  >
                    <LuPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* New Weight */}
              <div className="rounded-2xl border border-border/80 bg-white p-3.5">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#eef8f2] px-2 py-0.5 text-[10px] font-extrabold text-[#1E8349]">
                    {weightDiff}
                  </span>
                  <label className="flex items-center gap-1.5 text-xs font-extrabold text-text">
                    <span>الوزن الجديد (كغ)</span>
                    <LuScale
                      className="h-3.5 w-3.5 text-[#1E8349]"
                      aria-hidden="true"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-[#f8faf9] px-2.5 py-1.5">
                  <button
                    type="button"
                    onClick={() => adjustWeight(-0.1)}
                    aria-label="إنقاص الوزن"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white text-text shadow-2xs transition-colors hover:text-[#1E8349]"
                  >
                    <LuMinus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <div className="flex items-baseline gap-1">
                    <span className="font-title text-base font-extrabold text-text">
                      {weightKg}
                    </span>
                    <span className="text-[11px] font-bold text-muted">كغ</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => adjustWeight(0.1)}
                    aria-label="زيادة الوزن"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white text-text shadow-2xs transition-colors hover:text-[#1E8349]"
                  >
                    <LuPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Row 2: Measurement Date & Shoe Size (EU) */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {/* Measurement Date */}
              <div className="rounded-2xl border border-border/80 bg-white p-3.5">
                <div className="mb-2.5 flex items-center justify-end gap-1.5 text-xs font-extrabold text-text">
                  <span>تاريخ القياس</span>
                  <LuCalendar
                    className="h-3.5 w-3.5 text-[#1E8349]"
                    aria-hidden="true"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-[#f8faf9] px-3 py-2">
                  <button
                    type="button"
                    onClick={handleSetToday}
                    className="cursor-pointer rounded-lg border border-border/80 bg-white px-2.5 py-1 text-[10px] font-extrabold text-text transition-colors hover:border-[#1E8349] hover:text-[#1E8349]"
                  >
                    اليوم
                  </button>

                  <label className="relative flex cursor-pointer items-center text-xs font-bold text-text">
                    <span dir="ltr">{formatDisplayDate(measuredDate)}</span>
                    <input
                      type="date"
                      value={measuredDate}
                      onChange={(e) => setMeasuredDate(e.target.value)}
                      aria-label="تاريخ القياس"
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              {/* Shoe Size (EU) */}
              <div className="rounded-2xl border border-border/80 bg-white p-3.5">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-muted">
                    مقاسات EU
                  </span>
                  <label className="flex items-center gap-1.5 text-xs font-extrabold text-text">
                    <span>مقاس الحذاء (اختياري)</span>
                    <LuFootprints
                      className="h-3.5 w-3.5 text-[#1E8349]"
                      aria-hidden="true"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {SHOE_SIZES_EU.map((size) => {
                    const isSelected = shoeSizeEu === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setShoeSizeEu(size)}
                        className={`h-9 cursor-pointer rounded-xl text-xs font-extrabold transition-all ${
                          isSelected
                            ? "bg-[#1E8349] text-white shadow-2xs"
                            : "border border-border/80 bg-[#f8faf9] text-text hover:border-[#1E8349]"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Instant Smart Recommendation Banner */}
            <div className="flex items-start gap-3 rounded-2xl border border-[#d6ede0] bg-[#eef8f2] p-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1E8349] text-white">
                <LuSparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-0.5 text-right">
                <p className="text-xs font-extrabold text-[#156336]">
                  التوصية الذكية الفورية
                </p>
                <p className="text-[11px] font-bold text-text/85">
                  بناءً على القياسات الجديدة، المقاس الموصى به هو:{" "}
                  <span className="font-extrabold text-[#1E8349]">
                    {smartRecommendation.recommendedSize}
                  </span>{" "}
                  - {smartRecommendation.compatibility}.
                </p>
              </div>
            </div>

            {/* Optional Notes */}
            <div className="space-y-2 pt-0.5">
              <p className="text-xs font-bold text-muted">
                ملاحظات إضافية (اختياري):
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {OPTIONAL_NOTES.map((note) => {
                  const isActive = selectedNotes.includes(note.id);
                  return (
                    <button
                      key={note.id}
                      type="button"
                      onClick={() => toggleNote(note.id)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold transition-all ${
                        isActive
                          ? "border-[#b7dec7] bg-[#eef8f2] text-[#156336]"
                          : "border-border/80 bg-white text-muted hover:border-[#b7dec7] hover:text-text"
                      }`}
                    >
                      {isActive && (
                        <LuCheck
                          className="h-3.5 w-3.5 text-[#1E8349]"
                          aria-hidden="true"
                        />
                      )}
                      <span>{note.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-4">
              <Button
                type="submit"
                disabled={isSaving}
                radius="rounded-xl"
                className="flex h-10 items-center justify-center gap-2 !border-transparent !bg-[#1E8349] px-5 text-xs font-extrabold !text-white shadow-2xs transition-colors hover:!bg-[#186b3b] disabled:opacity-60"
              >
                <LuCheck className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isSaving ? "جاري الحفظ..." : "حفظ وتحديث القياسات"}
                </span>
              </Button>

              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-xl border border-border/90 bg-white px-5 py-2.5 text-xs font-bold text-text transition-colors hover:bg-[#f5f8f6]"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ChangeSizeModel;
