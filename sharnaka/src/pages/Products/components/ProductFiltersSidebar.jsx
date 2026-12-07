import React from "react";
import { FiSliders } from "react-icons/fi";
import { LuShieldCheck } from "react-icons/lu";

const AGE_GROUPS = [
  { id: "0-3m", label: "0-3 أشهر" },
  { id: "3-6m", label: "3-6 أشهر" },
  { id: "6-12m", label: "6-12 شهر" },
  { id: "1-2y", label: "1-2 سنة" },
  { id: "2-4y", label: "2-4 سنوات" },
  { id: "4-6y", label: "4-6 سنوات" },
];

const CONDITION_OPTIONS = [
  { id: "LIKE_NEW", label: "بحالة ممتازة كالجديد (لم تلبس)", count: 54 },
  { id: "GOOD", label: "ممتاز", count: 47 },
  { id: "FAIR", label: "جيد جداً", count: 24 },
];

const BRAND_OPTIONS = [
  { id: "Zara Kids", label: "Zara Kids", count: 41 },
  { id: "Next", label: "Next", count: 33 },
  { id: "H&M", label: "H&M", count: 26 },
  { id: "Liewood", label: "Liewood", count: 15 },
];

const COLOR_SWATCHES = [
  { id: "forest", label: "أخضر داكن", hex: "#2f5d46" },
  { id: "terracotta", label: "طوبي", hex: "#d96b43" },
  { id: "coral", label: "مرجاني", hex: "#ef8375" },
  { id: "mint", label: "نعناعي فاتح", hex: "#d8eee4" },
  { id: "blush", label: "وردي فاتح", hex: "#f3dfe2" },
  { id: "navy", label: "كحلي داكن", hex: "#122b3d" },
];

const DEFAULT_FILTERS = {
  ages: [],
  conditions: [],
  brands: [],
  maxPrice: 150000,
  color: null,
  page: 1,
};

function ProductFilterSidebar({
  filters = DEFAULT_FILTERS,
  onChangeFilters,
  onReset,
  minPrice = 25000,
  maxPriceLimit = 300000,
  className = "",
}) {
  const safeFilters = { ...DEFAULT_FILTERS, ...filters };

  const toggleArrayValue = (key, value) => {
    const current = Array.isArray(safeFilters[key]) ? safeFilters[key] : [];
    const exists = current.includes(value);
    const nextList = exists
      ? current.filter((item) => item !== value)
      : [...current, value];

    onChangeFilters?.({
      ...safeFilters,
      [key]: nextList,
      page: 1,
    });
  };

  const handleMaxPriceChange = (e) => {
    onChangeFilters?.({
      ...safeFilters,
      maxPrice: Number(e.target.value),
      page: 1,
    });
  };

  const handleColorSelect = (colorId) => {
    onChangeFilters?.({
      ...safeFilters,
      color: safeFilters.color === colorId ? null : colorId,
      page: 1,
    });
  };

  const currentMaxPrice = safeFilters.maxPrice ?? 150000;

  return (
    <aside
      aria-label="تصفية النتائج"
      className={`flex flex-col gap-4 text-right ${className}`}
    >
      {/* Main Filter Card */}
      <div className="rounded-3xl border border-border/80 bg-[#8B967980] p-5 shadow-2xs">
        {/* Header + Reset */}
        <div className="mb-5 flex items-center justify-between border-b border-border/60 pb-3.5">
          <div className="flex items-center gap-2">
            <FiSliders className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="font-title text-sm font-bold text-text sm:text-base">
              تصفية النتائج
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onReset?.()}
            className="cursor-pointer text-xs font-bold text-[#c25934] transition-opacity hover:opacity-75"
          >
            إعادة ضبط
          </button>
        </div>

        {/* 1. المقاس / العمر */}
        <div className="mb-5">
          <h3 className="mb-3 text-xs font-extrabold text-text">
            المقاس / العمر
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {AGE_GROUPS.map((age) => {
              const active = safeFilters.ages?.includes(age.id);
              return (
                <button
                  key={age.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleArrayValue("ages", age.id)}
                  className={`cursor-pointer rounded-xl border px-2 py-2 text-[11px] font-bold transition-all ${
                    active
                      ? "border-[#2f5d46] bg-[#2f5d46] text-white shadow-2xs"
                      : "border-border/80 bg-[#fbfcfb] text-text/80 hover:border-[#2f5d46]/50"
                  }`}
                >
                  {age.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. حالة القطعة */}
        <div className="mb-5 border-t border-border/60 pt-4">
          <h3 className="mb-3 text-xs font-extrabold text-text">حالة القطعة</h3>
          <ul className="space-y-2">
            {CONDITION_OPTIONS.map((cond) => {
              const checked = safeFilters.conditions?.includes(cond.id);
              return (
                <li key={cond.id}>
                  <label
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs transition-colors ${
                      checked
                        ? "bg-[#e8f3ed] font-bold text-[#1e4633]"
                        : "font-semibold text-text/80 hover:bg-[#f7faf8]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleArrayValue("conditions", cond.id)}
                        className="h-4 w-4 rounded border-border accent-[#2f5d46]"
                      />
                      <span>{cond.label}</span>
                    </span>
                    <span className="text-[11px] font-semibold text-muted">
                      {cond.count}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>

        {/* 3. الماركة */}
        <div className="mb-5 border-t border-border/60 pt-4">
          <h3 className="mb-3 text-xs font-extrabold text-text">الماركة</h3>
          <ul className="space-y-2.5">
            {BRAND_OPTIONS.map((brand) => {
              const checked = safeFilters.brands?.includes(brand.id);
              return (
                <li key={brand.id}>
                  <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-semibold text-text/85">
                    <span className="text-[11px] font-medium text-muted">
                      {brand.count}
                    </span>
                    <span className="flex items-center gap-2.5">
                      <span>{brand.label}</span>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleArrayValue("brands", brand.id)}
                        className="h-4 w-4 rounded border-border accent-[#2f5d46]"
                      />
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>

        {/* 4. نطاق السعر */}
        <div className="mb-5 border-t border-border/60 pt-4">
          <div className="mb-2.5 flex items-center justify-between text-xs font-extrabold">
            <span className="text-text">نطاق السعر</span>
            <span className="text-[#2f5d46]">
              حتى {currentMaxPrice.toLocaleString("en-US")} ل.س
            </span>
          </div>

          <input
            type="range"
            min={minPrice}
            max={maxPriceLimit}
            step={5000}
            value={currentMaxPrice}
            onChange={handleMaxPriceChange}
            aria-label="الحد الأقصى للسعر"
            className="w-full cursor-pointer accent-[#2f5d46]"
          />

          <div className="mt-1.5 flex items-center justify-between text-[11px] font-medium text-muted">
            <span>{minPrice.toLocaleString("en-US")} ل.س</span>
            <span>{maxPriceLimit.toLocaleString("en-US")} ل.س</span>
          </div>
        </div>

        {/* 5. اللون */}
        <div className="border-t border-border/60 pt-4">
          <h3 className="mb-3 text-xs font-extrabold text-text">اللون</h3>
          <div className="flex flex-wrap items-center gap-2.5">
            {COLOR_SWATCHES.map((swatch) => {
              const selected = safeFilters.color === swatch.id;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  title={swatch.label}
                  aria-label={swatch.label}
                  aria-pressed={selected}
                  onClick={() => handleColorSelect(swatch.id)}
                  style={{ backgroundColor: swatch.hex }}
                  className={`h-6 w-6 cursor-pointer rounded-full border transition-transform ${
                    selected
                      ? "scale-110 ring-2 ring-[#2f5d46] ring-offset-2"
                      : "border-black/15 hover:scale-105"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Hygiene Guarantee Box */}
      <div className="rounded-2xl border border-[#cde6d8] bg-[#8B9679BF] p-4 text-right">
        <div className="mb-1 flex items-center gap-2 text-xs font-extrabold text-[#245c43]">
          <LuShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>ضمان التعقيم الكامل</span>
        </div>
        <p className="text-[11px] leading-relaxed font-medium text-[#365c4b]">
          كل قطعة تمر بـ 4 مراحل فحص وتعقيم حراري آمن لبشرة الأطفال الحساسة.
        </p>
      </div>
    </aside>
  );
}

export default ProductFilterSidebar;
