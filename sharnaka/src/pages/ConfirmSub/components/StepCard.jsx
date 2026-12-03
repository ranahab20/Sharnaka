import React from "react";
import { LuCheck } from "react-icons/lu";

function StepCard({
  stepNumber,
  title,
  description,
  statusBadge,
  timingLabel,
  completed = false,
  className = "",
}) {
  return (
    <article
      className={`flex h-full flex-col justify-between rounded-2xl border border-border/70 bg-[#f6f9f7] p-4 text-right transition-colors ${className}`}
    >
      <div>
        {/* Top Row: Step Circle + Status/Timing Pill */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          {statusBadge ? (
            <span className="rounded-full bg-[#e39c88]/30 px-2.5 py-0.5 text-[10px] font-extrabold text-[#b84a32]">
              {statusBadge}
            </span>
          ) : timingLabel ? (
            <span className="text-[11px] font-semibold text-muted">
              {timingLabel}
            </span>
          ) : null}
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
              completed
                ? "bg-[#1E8349] text-white"
                : "border border-[#cce5d6] bg-[#e9f5ee] text-[#1E8349]"
            }`}
          >
            {completed ? (
              <LuCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              stepNumber
            )}
          </span>
        </div>

        {/* Title & Description */}
        <h3 className="font-title mb-1.5 text-xs font-bold text-text sm:text-sm">
          {stepNumber}. {title}
        </h3>
        <p className="text-[11px] leading-relaxed font-medium text-muted">
          {description}
        </p>
      </div>
    </article>
  );
}

export default StepCard;
