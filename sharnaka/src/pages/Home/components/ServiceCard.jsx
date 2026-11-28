import React from "react";
import { FaArrowLeft } from "react-icons/fa";
import SectionHeading from "../../../components/SectionHeading";
import Button from "../../../components/Button";

const CARD_STYLES = {
  mint: {
    iconBox: "bg-[#d7efe2] text-[#2b6e52]",
    badge: "bg-[#e3f5eb] text-[#2b6e52]",
    button:
      "!border-transparent !bg-[#d7efe2] !text-[#2b6e52] hover:!bg-[#c3e6d3]",
  },
  sky: {
    iconBox: "bg-[#d5effa] text-[#267396]",
    badge: "bg-[#e3f4fc] text-[#267396]",
    button:
      "!border-transparent !bg-[#d5effa] !text-[#267396] hover:!bg-[#bfe5f5]",
  },
  coral: {
    iconBox: "bg-[#f8dede] text-[#b8544e]",
    badge: "bg-[#fce9e9] text-[#b8544e]",
    button:
      "!border-transparent !bg-[#f8dede] !text-[#b8544e] hover:!bg-[#f2c8c8]",
  },
  amber: {
    iconBox: "bg-[#f9e7c8] text-[#b87d28]",
    badge: "bg-[#fdf2de] text-[#b87d28]",
    button:
      "!border-transparent !bg-[#f9e7c8] !text-[#b87d28] hover:!bg-[#f4daa9]",
  },
};

function ServiceCard({
  icon: Icon,
  badge,
  title,
  description,
  ctaLabel,
  onAction,
  theme = "mint",
  className = "",
}) {
  const current = CARD_STYLES[theme] || CARD_STYLES.mint;

  return (
    <article
      className={`flex h-full flex-col justify-between rounded-3xl border border-border/80 bg-white p-6 shadow-sm transition-transform duration-200 hover:-translate-y-1 ${className}`}
    >
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${current.iconBox}`}
          >
            {Icon && <Icon aria-hidden="true" />}
          </div>
        </div>

        <SectionHeading
          titleTag="h3"
          size="sm"
          align="right"
          eyebrow={badge}
          eyebrowClass={`${current.badge} px-3 py-1 text-[11px] font-bold`}
          title={title}
          subtitle={description}
          className="gap-2.5"
        />
      </div>

      <div className="mt-6">
        <Button
          type="button"
          onClick={onAction}
          radius="rounded-full"
          className={`flex w-full items-center justify-center gap-2 px-4 py-2.5 text-xs font-extrabold ${current.button}`}
        >
          <span>{ctaLabel}</span>
          <FaArrowLeft className="h-3 w-3" aria-hidden="true" />
        </Button>
      </div>
    </article>
  );
}

export default ServiceCard;
