import { useEffect, useRef, useState } from "react";
import { FiSliders } from "react-icons/fi";
import { LuCheck, LuShieldCheck } from "react-icons/lu";
import { COLOR_META, CONDITION_LABELS, SIZE_LABELS, getLabel } from "../../../lib/labels";
import { formatNumber } from "../../../lib/format";

// Max-price slider. Shows the value while dragging and writes it to the URL
// 400 ms after the user stops.
function PriceRange({ min, max, value, onCommit }) {
  const current = value === "" ? max : Number(value);
  const [draft, setDraft] = useState(current);
  const [lastValue, setLastValue] = useState(current);
  const timer = useRef(null);

  if (current !== lastValue) {
    setLastValue(current);
    setDraft(current);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  const step = Math.max(1000, Math.round((max - min) / 20 / 1000) * 1000);

  const handleChange = (event) => {
    const next = Number(event.target.value);
    setDraft(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onCommit(next >= max ? "" : next), 400);
  };

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between text-xs font-extrabold">
        <span className="text-text">نطاق السعر</span>
        <span className="text-olive">حتى {formatNumber(draft)} ل.س</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(Math.max(draft, min), max)}
        onChange={handleChange}
        aria-label="الحد الأعلى للسعر"
        className="w-full cursor-pointer accent-olive"
      />
      <div className="mt-1.5 flex items-center justify-between text-[11px] font-medium text-text/70">
        <span>{formatNumber(min)} ل.س</span>
        <span>{formatNumber(max)} ل.س</span>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="rounded-2xl bg-white/35 p-4">
      <h3 className="mb-3 text-xs font-extrabold text-text">{title}</h3>
      {children}
    </div>
  );
}

// Store filters (Figma 822:14714). Every group is a single choice because the
// catalog API takes one value per filter. facets: GET /catalog/facets payload.
function ProductFilterSidebar({ facets, filters, onChange, onReset, className = "" }) {
  const sizes = facets?.sizes ?? [];
  const conditions = facets?.conditions ?? [];
  const colors = facets?.colors ?? [];
  const priceRange = facets?.priceRange;

  const toggle = (key, value) => onChange({ [key]: filters[key] === value ? "" : value });

  return (
    <aside aria-label="تصفية النتائج" className={`flex flex-col gap-4 text-right ${className}`}>
      <div className="flex flex-col gap-4 rounded-3xl bg-sage/80 p-5 shadow-2xs">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-title text-base font-bold text-text">
            <FiSliders className="h-4 w-4" aria-hidden="true" />
            تصفية النتائج
          </h2>
          <button
            type="button"
            onClick={onReset}
            className="cursor-pointer rounded-full bg-cream px-3 py-1 text-[11px] font-bold text-olive transition-opacity hover:opacity-80"
          >
            إعادة ضبط
          </button>
        </div>

        {sizes.length > 0 && (
          <Section title="المقاس / العمر">
            <div className="grid grid-cols-3 gap-2">
              {sizes.map((size) => {
                const active = filters.size === size.value;
                return (
                  <button
                    key={size.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggle("size", size.value)}
                    className={`cursor-pointer whitespace-nowrap rounded-full border px-1 py-1.5 text-[10.5px] font-bold transition-all ${
                      active
                        ? "border-olive bg-olive text-white"
                        : "border-sand-line bg-cream text-text/85 hover:border-olive"
                    }`}
                  >
                    {getLabel(SIZE_LABELS, size.value)}
                  </button>
                );
              })}
            </div>
          </Section>
        )}

        {conditions.length > 0 && (
          <Section title="حالة القطعة">
            <ul className="space-y-1.5">
              {conditions.map((condition) => {
                const checked = filters.condition === condition.value;
                return (
                  <li key={condition.value}>
                    <label className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-1 py-1 text-xs font-semibold text-text">
                      <span className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggle("condition", condition.value)}
                          className="h-4 w-4 cursor-pointer accent-olive"
                        />
                        {getLabel(CONDITION_LABELS, condition.value)}
                      </span>
                      <span className="text-[11px] text-text/60">{condition.count}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </Section>
        )}

        {priceRange && priceRange.max > priceRange.min && (
          <PriceRange
            min={priceRange.min}
            max={priceRange.max}
            value={filters.maxPrice}
            onCommit={(value) => onChange({ maxPrice: value })}
          />
        )}

        {colors.length > 0 && (
          <div>
            <h3 className="mb-3 text-xs font-extrabold text-text">اللون</h3>
            <div className="flex flex-wrap items-center gap-2.5">
              {colors.map((color) => {
                const meta = COLOR_META[color.value];
                const selected = filters.color === color.value;
                const label = `${meta?.label ?? color.value} (${color.count})`;
                return (
                  <button
                    key={color.value}
                    type="button"
                    title={label}
                    aria-label={label}
                    aria-pressed={selected}
                    onClick={() => toggle("color", color.value)}
                    style={{ background: meta?.swatch ?? "#ccc" }}
                    className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-black/15 transition-transform ${
                      selected ? "scale-110 ring-2 ring-olive ring-offset-2 ring-offset-sage" : "hover:scale-105"
                    }`}
                  >
                    {selected && (
                      <LuCheck
                        className={`h-3.5 w-3.5 ${["white", "beige", "yellow"].includes(color.value) ? "text-olive" : "text-white"}`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl bg-sage/80 p-4">
        <div className="mb-1 flex items-center gap-2 text-xs font-extrabold text-text">
          <LuShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          ضمان التعقيم الكامل
        </div>
        <p className="text-[11px] leading-relaxed font-medium text-text/85">
          كل قطعة تمر بـ 4 مراحل فحص وتعقيم حراري آمن لبشرة الأطفال الحساسة.
        </p>
      </div>
    </aside>
  );
}

export default ProductFilterSidebar;
