import { useEffect, useRef, useState } from "react";
import { LuCheck, LuSlidersHorizontal } from "react-icons/lu";
import { formatNumber, CURRENCY } from "../../lib/format";
import { COLOR_META, CONDITION_LABELS, SIZE_LABELS, getLabel } from "../../lib/labels";

const PRICE_STEP = 1000;

// Max-price slider. Keeps its own value while dragging and writes it to the
// URL 300 ms after the last change.
function PriceSlider({ min, max, value, onCommit }) {
  const current = value ? Math.min(Number(value), max) : max;
  const [local, setLocal] = useState(current);
  const [lastCurrent, setLastCurrent] = useState(current);
  const timer = useRef(null);

  // The URL changed from outside (reset): follow it.
  if (current !== lastCurrent) {
    setLastCurrent(current);
    setLocal(current);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleChange = (event) => {
    const next = Number(event.target.value);
    setLocal(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onCommit(next >= max ? "" : next), 300);
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs font-extrabold text-ink">
        <span>سعر الإيجار اليومي</span>
        <span className="text-olive">
          حتى {formatNumber(local)} {CURRENCY}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={PRICE_STEP}
        value={local}
        onChange={handleChange}
        aria-label="الحد الأقصى لسعر الإيجار اليومي"
        className="w-full cursor-pointer accent-olive"
      />
      <div className="mt-1 flex items-center justify-between text-[11px] font-medium text-ink/70">
        <span>
          {formatNumber(min)} {CURRENCY}
        </span>
        <span>
          {formatNumber(max)} {CURRENCY}
        </span>
      </div>
    </div>
  );
}

function ChipGroup({ title, options, value, onChange, columns = "grid-cols-2" }) {
  if (!options.length) return null;
  return (
    <div>
      <h3 className="mb-2.5 text-xs font-extrabold text-ink">{title}</h3>
      <div className={`grid gap-2 ${columns}`}>
        {options.map((option) => {
          const active = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(active ? "" : option.value)}
              className={`cursor-pointer rounded-full border px-2 py-1.5 text-[11px] font-bold transition-colors ${
                active
                  ? "border-olive bg-olive text-white"
                  : "border-sand-line bg-cream text-ink/80 hover:border-olive"
              }`}
            >
              {option.label}
              {typeof option.count === "number" && (
                <span className={active ? "text-white/70" : "text-ink/50"}> ({option.count})</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Filter sidebar for the rent list. Every group is a single choice
// (the catalog API takes one value per filter).
function RentFilters({ facets, filters, onChange, onReset, hasActiveFilters }) {
  const sizes = (facets?.sizes ?? []).map((facet) => ({
    value: facet.value,
    label: getLabel(SIZE_LABELS, facet.value),
    count: facet.count,
  }));
  const conditions = (facets?.conditions ?? []).map((facet) => ({
    value: facet.value,
    label: getLabel(CONDITION_LABELS, facet.value),
    count: facet.count,
  }));
  const colors = (facets?.colors ?? []).filter((facet) => COLOR_META[facet.value]);
  const priceMin = Number(facets?.priceRange?.min ?? 0);
  const priceMax = Number(facets?.priceRange?.max ?? 0);

  return (
    <aside aria-label="تصفية النتائج" className="flex flex-col gap-4 text-right">
      <div className="flex flex-col gap-5 rounded-[22px] bg-sage/45 p-5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-title text-base font-bold text-ink">
            <LuSlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            تصفية النتائج
          </h2>
          <button
            type="button"
            onClick={onReset}
            disabled={!hasActiveFilters}
            className="cursor-pointer rounded-full bg-sand px-3 py-1 text-[11px] font-bold text-ink transition-opacity hover:opacity-80 disabled:cursor-default disabled:opacity-50"
          >
            إعادة ضبط
          </button>
        </div>

        <ChipGroup
          title="المقاس"
          options={sizes}
          value={filters.size}
          onChange={(size) => onChange({ size })}
        />

        {colors.length > 0 && (
          <div>
            <h3 className="mb-2.5 text-xs font-extrabold text-ink">اللون</h3>
            <div className="flex flex-wrap gap-2.5">
              {colors.map((facet) => {
                const meta = COLOR_META[facet.value];
                const active = filters.color === facet.value;
                const darkSwatch = ["black", "blue", "green", "red"].includes(facet.value);
                return (
                  <button
                    key={facet.value}
                    type="button"
                    title={`${meta.label} (${facet.count})`}
                    aria-label={`${meta.label} (${facet.count})`}
                    aria-pressed={active}
                    onClick={() => onChange({ color: active ? "" : facet.value })}
                    style={{ background: meta.swatch }}
                    className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-black/15 transition-transform hover:scale-105 ${
                      active ? "ring-2 ring-olive ring-offset-2 ring-offset-sage-pale" : ""
                    }`}
                  >
                    {active && (
                      <LuCheck
                        className={`h-3.5 w-3.5 ${darkSwatch ? "text-white" : "text-ink"}`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <ChipGroup
          title="حالة القطعة"
          options={conditions}
          value={filters.condition}
          onChange={(condition) => onChange({ condition })}
        />

        {priceMax > priceMin && (
          <PriceSlider
            min={Math.floor(priceMin / PRICE_STEP) * PRICE_STEP}
            max={Math.ceil(priceMax / PRICE_STEP) * PRICE_STEP}
            value={filters.maxPrice}
            onCommit={(maxPrice) => onChange({ maxPrice })}
          />
        )}
      </div>

      <div className="rounded-[18px] bg-sage/70 p-4 text-ink">
        <p className="mb-1 text-xs font-extrabold">ضمان التعقيم الكامل</p>
        <p className="text-[11px] leading-relaxed">
          كل قطعة تُعقّم بالبخار وتُفحص قبل كل حجز، وتصلك جاهزة للمناسبة.
        </p>
      </div>
    </aside>
  );
}

export default RentFilters;
