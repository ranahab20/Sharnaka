import React, { useState } from "react";
import { LuPlus, LuSlidersHorizontal } from "react-icons/lu";
import SectionHeading from "../../../components/SectionHeading";
import ChildCard from "./ChildCard";
import ChangeSizeModel from "../../../components/ChangeSizeModel"; // adjust path if needed

const DEFAULT_CHILDREN = [
  {
    id: "child-zain",
    name: "زين",
    ageLabel: "سنتان و3 أشهر",
    currentSizeLabel: "المقاس الحالي: 92 - 98 سم",
    avatar: "https://placehold.co/112x112/e6efe9/234b36?text=Zain",
    isVerified: true,
    progressLabel: "مؤشر المقاس القادم (104 سم)",
    progressPercent: 82,
    progressVariant: "coral",
    recommendationText:
      "جهزنا لك توصيات المقاس التالي تلقائياً في الصندوق القادم",
    itemsCountLabel: "8 قطع بحوزته حالياً",
    wardrobeLinkLabel: "تصفح خزانة زين",
  },
  {
    id: "child-yara",
    name: "يارا",
    ageLabel: "6 أشهر",
    currentSizeLabel: "المقاس الحالي: 68 - 74 سم",
    avatar: "https://placehold.co/112x112/f3e8e2/5c463c?text=Yara",
    isVerified: false,
    progressLabel: "مؤشر المقاس القادم (80 سم)",
    progressPercent: 35,
    progressVariant: "green",
    recommendationText: "القطع المنسقة تناسب حركتها الأولى ومرحلة الجلوس",
    itemsCountLabel: "6 قطع بحوزتها حالياً",
    wardrobeLinkLabel: "تصفح خزانة يارا",
  },
];

function MyChildren({
  childrenProfiles = DEFAULT_CHILDREN,
  onUpdateMeasurements,
  onAddChild,
  onBrowseWardrobe,
  className = "",
}) {
  const [isChangeSizeOpen, setIsChangeSizeOpen] = useState(false);

  return (
    <section
      dir="rtl"
      aria-label="ملفات أطفالي ومتتبع النمو الدوري"
      className={`text-right ${className}`}
    >
      {/* Section Top Header Row */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-6 w-1 rounded-full bg-[#1E8349]"
          />
          <SectionHeading
            title="ملفات أطفالي ومتتبع النمو الدوري"
            align="right"
          />
        </div>

        <button
          type="button"
          onClick={() => setIsChangeSizeOpen(true)}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-extrabold text-[#1E8349] transition-opacity hover:opacity-80"
        >
          <LuSlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>تحديث القياسات والأطوال</span>
        </button>
      </div>

      {/* Cards Grid: Child Cards + Add Child Card */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {childrenProfiles.map((child) => (
          <ChildCard
            key={child.id}
            child={child}
            onBrowseWardrobe={onBrowseWardrobe}
          />
        ))}

        {/* Add New Child Card */}
        <button
          type="button"
          onClick={onAddChild}
          className="flex min-h-[260px] w-full cursor-pointer flex-col items-center justify-center rounded-[24px] border border-dashed border-[#c7ddd1] bg-[#f4f8f6] p-6 text-center transition-all hover:border-[#1E8349] hover:bg-[#eef7f2]"
        >
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#1E8349] shadow-2xs">
            <LuPlus className="h-5 w-5" aria-hidden="true" />
          </span>

          <h3 className="font-title mb-1.5 text-base font-bold text-text">
            إضافة طفل جديد
          </h3>
          <p className="mb-4 max-w-[210px] text-xs leading-relaxed font-medium text-muted">
            سجلي مقاسات طفلك الجديد لنبدأ تجهيز صناديقه الدائرية
          </p>

          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1E8349]">
            <span>إضافة ملف نمو +</span>
          </span>
        </button>
      </div>

      {/* ChangeSizeModel Overlay */}
      {isChangeSizeOpen && (
        <ChangeSizeModel
          childName={childrenProfiles[0]?.name}
          onClose={() => setIsChangeSizeOpen(false)}
          onSaveMeasurements={async (updatedMeasurements) => {
            await onUpdateMeasurements?.(
              childrenProfiles[0]?.id,
              updatedMeasurements,
            );
            setIsChangeSizeOpen(false);
          }}
        />
      )}
    </section>
  );
}

export default MyChildren;
