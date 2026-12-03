import React from "react";
import { LuCheck, LuChevronLeft } from "react-icons/lu";

function ChildCard({ child, onBrowseWardrobe, className = "" }) {
  if (!child) return null;

  const {
    id,
    name,
    ageLabel,
    currentSizeLabel,
    avatar,
    isVerified = false,
    progressLabel,
    progressPercent = 0,
    progressVariant = "green", // "green" | "coral"
    recommendationText,
    itemsCountLabel,
    wardrobeLinkLabel,
  } = child;

  const clampedPercent = Math.max(
    0,
    Math.min(100, Number(progressPercent) || 0),
  );
  const isCoral = progressVariant === "coral";

  return (
    <article
      dir="rtl"
      className={`flex h-full flex-col justify-between rounded-[24px] border border-border/70 bg-white p-5 text-right shadow-2xs transition-all hover:border-[#1E8349]/40 ${className}`}
    >
      <div>
        {/* Header: Avatar + Name, Age & Current Size Pill */}
        <div className="mb-4 flex items-start justify-start gap-3.5">
          <div className="relative shrink-0">
            <img
              src={avatar}
              alt={name}
              className="h-14 w-14 rounded-full object-cover ring-2 ring-[#eef7f2]"
            />
            {isVerified && (
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -left-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#1E8349] text-white"
              >
                <LuCheck className="h-3 w-3" />
              </span>
            )}
          </div>

          <div className="flex-1 text-right">
            <h3 className="font-title text-base font-bold text-text">{name}</h3>
            {ageLabel && (
              <p className="text-xs font-medium text-muted">{ageLabel}</p>
            )}
            {currentSizeLabel && (
              <div className="mt-2">
                <span className="inline-flex items-center rounded-lg bg-[#eef8f2] px-2.5 py-1 text-[11px] font-bold text-[#1f6b43]">
                  {currentSizeLabel}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Growth Indicator & Recommendation Box */}
        <div className="mb-4 rounded-2xl bg-[#f4f8f6] p-3.5">
          {progressLabel && (
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-text/90">
                {progressLabel}
              </span>
              <span
                className={`text-xs font-extrabold ${
                  isCoral ? "text-[#c85a3a]" : "text-[#1E8349]"
                }`}
              >
                {clampedPercent}% من المدة
              </span>
            </div>
          )}

          <div className="mb-2.5 h-2 w-full overflow-hidden rounded-full bg-[#e3ece7]">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isCoral ? "bg-[#df6d4a]" : "bg-[#1E8349]"
              }`}
              style={{ width: `${clampedPercent}%` }}
            />
          </div>

          {recommendationText && (
            <p className="text-[11px] leading-relaxed font-medium text-muted">
              {recommendationText}
            </p>
          )}
        </div>
      </div>

      {/* Footer: Browse Wardrobe Link + Current Items Count */}
      <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-3 text-xs">
        <button
          type="button"
          onClick={() => onBrowseWardrobe?.(child)}
          className="inline-flex cursor-pointer items-center gap-1 font-extrabold text-[#1E8349] transition-opacity hover:opacity-80"
        >
          <span>{wardrobeLinkLabel || `تصفح خزانة ${name}`}</span>
          <LuChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        {itemsCountLabel && (
          <span className="font-semibold text-muted">{itemsCountLabel}</span>
        )}
      </div>
    </article>
  );
}

export default ChildCard;
