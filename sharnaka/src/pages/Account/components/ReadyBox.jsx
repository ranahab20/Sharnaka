import React from "react";
import { LuTruck, LuPackageCheck, LuEye } from "react-icons/lu";
import SectionHeading from "../../../components/SectionHeading";
import Button from "../../../components/Button";

const DEFAULT_READY_BOX = {
  sectionTitle: "صندوق الاشتراك الدوري الجاهز",
  cycleLabel: "دورة كل شهرين",
  planBadge: "باقة المستكشف الصغير",
  boxTitle: "صندوق الربيع التجديدي",
  piecesSummary: "(12 قطعة منسقة)",
  expectedShippingLabel: "تاريخ الشحن المتوقع:",
  expectedShippingDate: "2 آذار 2025 (خلال 6 أيام)",
  statusText: "حالة الصندوق: تم اختيار القطع وبدء التعقيم المعتمد",
  stageLabel: "المرحلة 3 من 4",
  stages: [
    {
      id: "taste",
      label: "تخصيص الذوق",
      state: "done", // "done" | "active" | "upcoming"
    },
    {
      id: "sizes",
      label: "اختيار المقاسات",
      state: "done",
    },
    {
      id: "sterilization",
      label: "الفحص والتعقيم",
      state: "active",
    },
    {
      id: "delivery",
      label: "تسليم المندوب",
      state: "upcoming",
    },
  ],
  sampleCaption: "عينة من القطع المجهزة لكِ في هذا الصندوق:",
  sampleItems: [
    {
      id: "piece-1",
      name: "قميص قطن",
      image: "https://placehold.co/180x180/ece7e1/5c5246?text=Shirt",
    },
    {
      id: "piece-2",
      name: "شورت كتان",
      image: "https://placehold.co/180x180/dce7de/3a5440?text=Shorts",
    },
    {
      id: "piece-3",
      name: "كارديجان",
      image: "https://placehold.co/180x180/f2ebe2/665848?text=Cardigan",
    },
    {
      id: "piece-4",
      name: "سالوبيت",
      image: "https://placehold.co/180x180/e6b8a2/6b3f2b?text=Romper",
    },
    {
      id: "piece-5",
      name: "فستان ربيعي",
      image: "https://placehold.co/180x180/f5efe6/5c5347?text=Dress",
    },
  ],
  extraPiecesCount: 7,
  extraPiecesLabel: "قطع أخرى",
  previewCtaLabel: "معاينة وتخصيص قطع الصندوق القادم",
  pauseCtaLabel: "تجميد أو تأجيل الصندوق (للسفر)",
};

function getStageBarClass(state) {
  switch (state) {
    case "done":
      return "bg-[#1E8349]";
    case "active":
      return "bg-gradient-to-l from-[#1E8349] via-[#1E8349] to-[#d9ece2]";
    case "upcoming":
    default:
      return "bg-[#e3ece7]";
  }
}

function getStageTextClass(state) {
  switch (state) {
    case "active":
      return "font-extrabold text-[#1E8349]";
    case "done":
      return "font-bold text-text/80";
    case "upcoming":
    default:
      return "font-medium text-muted";
  }
}

function ReadyBox({
  box = DEFAULT_READY_BOX,
  onPreviewAndCustomize,
  onPauseOrPostpone,
  className = "",
}) {
  if (!box) return null;

  const {
    sectionTitle,
    cycleLabel,
    planBadge,
    boxTitle,
    piecesSummary,
    expectedShippingLabel,
    expectedShippingDate,
    statusText,
    stageLabel,
    stages = [],
    sampleCaption,
    sampleItems = [],
    extraPiecesCount = 0,
    extraPiecesLabel = "قطع أخرى",
    previewCtaLabel,
    pauseCtaLabel,
  } = box;

  return (
    <section
      dir="rtl"
      aria-label={sectionTitle}
      className={`text-right ${className}`}
    >
      {/* Top Section Header Row */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-6 w-1 rounded-full bg-[#1E8349]"
          />
          <SectionHeading title={sectionTitle} align="right" />
        </div>

        {cycleLabel && (
          <span className="text-xs font-semibold text-muted">{cycleLabel}</span>
        )}
      </div>

      {/* Main Ready Box Card */}
      <div className="rounded-[26px] border border-border/70 bg-white p-5 shadow-2xs sm:p-7">
        {/* Card Header: Plan Pill, Box Title & Expected Shipping Date */}
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            {planBadge && (
              <div className="mb-2">
                <span className="inline-flex items-center rounded-full bg-[#f6dfd8] px-3 py-1 text-[11px] font-extrabold text-[#b4533c]">
                  {planBadge}
                </span>
              </div>
            )}

            <h3 className="font-title text-lg font-bold text-text sm:text-xl">
              {boxTitle}{" "}
              {piecesSummary && (
                <span className="font-semibold text-muted">
                  {piecesSummary}
                </span>
              )}
            </h3>
          </div>

          {expectedShippingDate && (
            <div className="text-right sm:text-left">
              {expectedShippingLabel && (
                <p className="text-[11px] font-medium text-muted">
                  {expectedShippingLabel}
                </p>
              )}
              <div className="mt-1 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1E8349] sm:text-sm">
                <LuTruck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{expectedShippingDate}</span>
              </div>
            </div>
          )}
        </div>

        {/* Status & 4-Stage Progress Bar Box */}
        <div className="mb-6 rounded-2xl border border-[#e3efe8] bg-[#f4f9f6] p-4 sm:p-5">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center justify-start gap-2">
              <LuPackageCheck
                className="h-4 w-4 shrink-0 text-[#1E8349]"
                aria-hidden="true"
              />
              <span className="font-extrabold text-text">{statusText}</span>
            </div>

            {stageLabel && (
              <span className="font-extrabold text-[#1E8349]">
                {stageLabel}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {stages.map((stage) => (
              <div key={stage.id} className="space-y-1.5">
                <div
                  className={`h-1.5 w-full rounded-full ${getStageBarClass(
                    stage.state,
                  )}`}
                />
                <p className={`text-[11px] ${getStageTextClass(stage.state)}`}>
                  {stage.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Sample Pieces Strip */}
        <div className="mb-6">
          {sampleCaption && (
            <p className="mb-3 text-xs font-bold text-muted">{sampleCaption}</p>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {sampleItems.map((item) => (
              <div
                key={item.id}
                className="group relative aspect-square overflow-hidden rounded-2xl border border-border/60 bg-[#f6f8f7]"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="pointer-events-none absolute right-2 bottom-2 rounded-lg bg-white/95 px-2.5 py-0.5 text-[10px] font-extrabold text-text shadow-2xs">
                  {item.name}
                </span>
              </div>
            ))}

            {/* "+7 قطع أخرى" Tile */}
            {extraPiecesCount > 0 && (
              <div className="flex aspect-square flex-col items-center justify-center rounded-2xl border border-[#d6eadf] bg-[#ebf6ef] p-3 text-center">
                <span className="font-title text-lg font-extrabold text-[#1E8349]">
                  +{extraPiecesCount}
                </span>
                <span className="mt-0.5 text-[11px] font-bold text-[#1f6b43]">
                  {extraPiecesLabel}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <Button
            type="button"
            onClick={() => onPreviewAndCustomize?.(box)}
            radius="rounded-xl"
            className="inline-flex h-11 items-center gap-2 !border-transparent !bg-[#1E8349] px-5 text-xs font-extrabold !text-white shadow-xs transition-colors hover:!bg-[#186b3b]"
          >
            <LuEye className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{previewCtaLabel}</span>
          </Button>

          <Button
            type="button"
            onClick={() => onPauseOrPostpone?.(box)}
            radius="rounded-xl"
            className="inline-flex h-11 items-center gap-2 !border-border/70 !bg-[#f4f8f6] px-4 text-xs font-bold !text-text/80 transition-colors hover:!bg-[#e9f2ed]"
          >
            <span>{pauseCtaLabel}</span>
          </Button>
        </div>
      </div>
    </section>
  );
}

export default ReadyBox;
