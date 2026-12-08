import React from "react";
import { LuChevronLeft, LuRuler, LuSlidersHorizontal } from "react-icons/lu";

function calculateAge(birthDate) {
  if (!birthDate) return "";

  const birth = new Date(birthDate);
  const today = new Date();

  if (Number.isNaN(birth.getTime()) || birth > today) return "";

  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();

  if (today.getDate() < birth.getDate()) {
    months--;
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  if (years > 0) {
    return months > 0 ? `${years} سنة و ${months} شهر` : `${years} سنة`;
  }

  return `${Math.max(0, months)} شهر`;
}

function ChildCard({
  child,
  onBrowseWardrobe,
  onUpdateMeasurements,
  className = "",
}) {
  if (!child) return null;

  const { name, birthDate, height } = child;

  const ageLabel = calculateAge(birthDate);

  const heightLabel =
    height !== null && height !== undefined && Number.isFinite(Number(height))
      ? `${Number(height)} سم`
      : "غير محدد";

  const initials = name?.charAt(0) || "؟";

  return (
    <article
      dir="rtl"
      className={`flex h-full flex-col justify-between rounded-[24px] border border-border/70 bg-white p-5 text-right shadow-2xs transition-all hover:border-[#1E8349]/40 ${className}`}
    >
      <div>
        {/* Avatar + Name + Age */}
        <div className="mb-4 flex items-start gap-3.5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#eef7f2] text-xl font-bold text-[#1E8349]">
            {initials}
          </div>

          <div className="flex-1 text-right">
            <h3 className="font-title text-base font-bold text-text">{name}</h3>

            <p className="mt-1 text-xs font-medium text-text">
              {ageLabel ? `العمر: ${ageLabel}` : "العمر غير محدد"}
            </p>
          </div>
        </div>

        {/* Height */}
        <div className="mb-4 rounded-2xl bg-[#f4f8f6] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <LuRuler className="h-4 w-4 text-[#1E8349]" />
              <span className="text-xs font-bold text-text">الطول الحالي</span>
            </div>

            <span className="text-sm font-extrabold text-[#1E8349]">
              {heightLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/50 pt-3 text-xs">
        <button
          type="button"
          onClick={() => onBrowseWardrobe?.(child)}
          className="inline-flex cursor-pointer items-center gap-1 font-extrabold text-[#1E8349] transition-opacity hover:opacity-80"
        >
          <span>تصفح خزانة {name}</span>
          <LuChevronLeft className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onUpdateMeasurements}
          className="inline-flex cursor-pointer items-center gap-1.5 font-extrabold text-[#1E8349] transition-opacity hover:opacity-80"
        >
          <LuSlidersHorizontal className="h-3.5 w-3.5" />
          <span>تحديث القياسات</span>
        </button>
      </div>
    </article>
  );
}

export default ChildCard;
