import React, { useState } from "react";
import { LuPlus } from "react-icons/lu";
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
  const [selectedChild, setSelectedChild] = useState(null);

  const handleSaveMeasurements = async (updatedMeasurements) => {
    if (!selectedChild || !onUpdateMeasurements) return;

    const height = Number(updatedMeasurements.heightCm);

    if (!Number.isFinite(height) || height < 0) {
      throw new Error("يرجى إدخال طول صحيح.");
    }

    try {
      await onUpdateMeasurements(selectedChild.id, {
        ...updatedMeasurements,
        heightCm: height,
      });

      setSelectedChild(null);
    } catch (err) {
      console.error("Failed to update measurements:", err);
      throw err;
    }
  };

  return (
    <section
      dir="rtl"
      aria-label="ملفات أطفالي ومتتبع النمو الدوري"
      className={`text-right ${className}`}
    >
      {/* Section Header */}
      <div className="mb-5 flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="h-6 w-1 rounded-full bg-[#1E8349]"
        />

        <SectionHeading
          title="ملفات أطفالي ومتتبع النمو الدوري"
          align="right"
        />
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
              onUpdateMeasurements={() => setSelectedChild(child)}
            />
          ))
        )}

        {/* Add New Child Card */}
        {!isLoading && !isError && (
          <button
            type="button"
            onClick={onAddChild}
            className="flex min-h-[260px] w-full cursor-pointer flex-col items-center justify-center rounded-[24px] border border-dashed border-[#c7ddd1] bg-[#f4f8f6] p-6 text-center transition-all hover:border-[#1E8349] hover:bg-[#eef7f2]"
          >
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-card text-primary shadow-2xs">
              <LuPlus className="h-5 w-5" aria-hidden="true" />
            </span>

            <h3 className="font-title mb-1.5 text-base font-bold text-text">
              إضافة طفل جديد
            </h3>

            <p className="mb-4 max-w-[210px] text-xs leading-relaxed font-medium text-muted">
              سجلي مقاسات طفلك الجديد لنبدأ تجهيز صناديقه الدائرية
            </p>

            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-primary">
              إضافة ملف نمو +
            </span>
          </button>
        )}
      </div>

      {/* Change Size Modal */}
      {selectedChild && (
        <ChangeSizeModel
          key={selectedChild.id}
          childName={selectedChild.name}
          previousMeasurements={{
            heightCm: Number(selectedChild.height ?? 0),
            weightKg: 12.8,
            shoeSizeEu: "23",
          }}
          initialValues={{
            heightCm: Number(selectedChild.height ?? 0),
            weightKg: 13.1,
            shoeSizeEu: "23",
            measuredDate: new Date().toISOString().slice(0, 10),
            selectedNotes: [],
          }}
          onClose={() => setSelectedChild(null)}
          onSaveMeasurements={handleSaveMeasurements}
        />
      )}
    </section>
  );
}

export default MyChildren;
