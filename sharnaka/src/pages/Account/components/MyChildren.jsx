import React, { useState } from "react";
import { LuPlus, LuSlidersHorizontal } from "react-icons/lu";
import SectionHeading from "../../../components/SectionHeading";
import ChildCard from "./ChildCard";
import ChangeSizeModel from "../../../components/ChangeSizeModel";

function MyChildren({
  childrenProfiles = [],
  isLoading = false,
  isError = false,
  error,
  onUpdateMeasurements,
  onAddChild,
  onBrowseWardrobe,
  className = "",
}) {
  const [isChangeSizeOpen, setIsChangeSizeOpen] = useState(false);

  const firstChild = childrenProfiles[0];

  const handleSaveMeasurements = async (updatedMeasurements) => {
    if (!firstChild || !onUpdateMeasurements) return;

    try {
      await onUpdateMeasurements(firstChild.id, updatedMeasurements);
      setIsChangeSizeOpen(false);
    } catch (err) {
      console.error("Failed to update measurements:", err);
    }
  };

  return (
    <section
      dir="rtl"
      aria-label="ملفات أطفالي ومتتبع النمو الدوري"
      className={`text-right ${className}`}
    >
      {/* Section Header */}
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
          disabled={!firstChild}
          onClick={() => setIsChangeSizeOpen(true)}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1E8349] transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <LuSlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>تحديث القياسات والأطوال</span>
        </button>
      </div>

      {/* Children Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <p className="col-span-full py-8 text-center text-sm text-muted">
            جارٍ تحميل ملفات الأطفال...
          </p>
        ) : isError ? (
          <p className="col-span-full py-8 text-center text-sm text-red-500">
            {error?.response?.data?.message ||
              "حدث خطأ أثناء تحميل ملفات الأطفال."}
          </p>
        ) : childrenProfiles.length === 0 ? (
          <p className="col-span-full py-8 text-center text-sm text-muted">
            لا توجد ملفات أطفال حتى الآن. أضيفي ملف طفلك للبدء!
          </p>
        ) : (
          childrenProfiles.map((child) => (
            <ChildCard
              key={child.id}
              child={child}
              onBrowseWardrobe={onBrowseWardrobe}
            />
          ))
        )}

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
            إضافة ملف نمو +
          </span>
        </button>
      </div>

      {/* Change Size Modal */}
      {isChangeSizeOpen && firstChild && (
        <ChangeSizeModel
          childName={firstChild.name}
          onClose={() => setIsChangeSizeOpen(false)}
          onSaveMeasurements={handleSaveMeasurements}
        />
      )}
    </section>
  );
}

export default MyChildren;
