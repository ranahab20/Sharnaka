import React from "react";
import { HiArrowLeft } from "react-icons/hi2";
import SectionHeading from "../../../components/SectionHeading";

function OfferCard({
  eyebrow,
  badge,
  title,
  description,
  image,
  imageAlt = "",
  metaTag,
  ctaLabel,
  ctaHref,
  onCtaClick,
  cardClass = "border-[#f6e7b8] bg-[#fffbeb]",
  badgeClass = "bg-[#f8d7ce] text-[#a3482d]",
  eyebrowClass = "text-[#9a6b1f]",
  accentTextClass = "text-[#8b5e14]",
  className = "",
}) {
  const hasAction = Boolean(ctaLabel && (ctaHref || onCtaClick));

  return (
    <article
      className={`flex h-full flex-col justify-between rounded-[26px] border p-5 text-right shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm sm:p-6 ${cardClass} ${className}`}
    >
      <div>
        {/* Top Row in RTL: Badge on Right, Secondary Eyebrow on Left */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          {badge ? (
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-extrabold ${badgeClass}`}
            >
              {badge}
            </span>
          ) : (
            <span />
          )}

          {eyebrow && (
            <span className={`text-[11px] font-bold ${eyebrowClass}`}>
              {eyebrow}
            </span>
          )}
        </div>

        {/* Title & Description */}
        <SectionHeading
          titleTag="h3"
          size="sm"
          align="right"
          title={title}
          subtitle={description}
          className="mb-4 gap-1.5 [&>h3]:font-bold [&>p]:text-xs [&>p]:leading-relaxed sm:[&>p]:text-[13px]"
        />

        {/* Image Area (for assets imports) */}
        <div className="mb-5 flex h-36 w-full items-center justify-center overflow-hidden rounded-2xl border border-black/5 bg-white/45 p-3 sm:h-40">
          {image ? (
            <img
              src={image}
              alt={imageAlt || title}
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-103"
            />
          ) : (
            <span className="text-[11px] font-semibold text-muted/70">
              صورة العرض
            </span>
          )}
        </div>
      </div>

      {/* Bottom Row in RTL: White Pill Tag on Right, Optional Action Link on Left */}
      <div className="flex items-center justify-between gap-3 pt-1">
        {metaTag ? (
          <span
            className={`inline-flex items-center rounded-xl bg-white/90 px-3 py-1.5 text-[11px] font-extrabold shadow-2xs ${accentTextClass}`}
          >
            {metaTag}
          </span>
        ) : (
          <span />
        )}

        {hasAction &&
          (ctaHref ? (
            <a
              href={ctaHref}
              onClick={onCtaClick}
              className={`inline-flex items-center gap-1.5 text-xs font-extrabold transition-opacity hover:opacity-75 ${accentTextClass}`}
            >
              <span>{ctaLabel}</span>
              <HiArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          ) : (
            <button
              type="button"
              onClick={onCtaClick}
              className={`inline-flex cursor-pointer items-center gap-1.5 text-xs font-extrabold transition-opacity hover:opacity-75 ${accentTextClass}`}
            >
              <span>{ctaLabel}</span>
              <HiArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          ))}
      </div>
    </article>
  );
}

export default OfferCard;