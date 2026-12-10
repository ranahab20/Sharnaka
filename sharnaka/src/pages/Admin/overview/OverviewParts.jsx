import { adminCardClass } from "../../../components/admin";
import { formatNumber } from "../../../lib/format";
import { monthShortLabel } from "../shared/admin-format";

const CHART_HEIGHT = 170; // tallest bar, px (Figma)

// White overview card with a title.
export function OverviewCard({ title, children, className = "", gap = "gap-4" }) {
  return (
    <section className={`flex flex-col ${gap} p-6 ${adminCardClass} ${className}`}>
      <h2 className="font-title text-[22px] leading-tight font-bold text-olive">{title}</h2>
      {children}
    </section>
  );
}

// Cream tile: small label, big number.
export function MetricBox({ label, value, size = "md", loading = false }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-[14px] border border-sand bg-cream p-4">
      <span className="text-sm font-medium text-stone">{label}</span>
      {loading ? (
        <span className="h-8 w-20 animate-pulse rounded-lg bg-sand-deep" aria-hidden="true" />
      ) : (
        <span
          className={`font-title leading-tight font-bold text-olive ${size === "lg" ? "text-[28px]" : "text-[26px]"}`}
        >
          {value ?? "—"}
        </span>
      )}
    </div>
  );
}

// Label + number + horizontal bar (share of `total`).
export function ProgressRow({ label, value, total, color, loading = false }) {
  const percent = total > 0 ? Math.min(100, (value / total) * 100) : 0;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-[15px]">
        <span className="font-medium text-stone">{label}</span>
        {loading ? (
          <span className="h-4 w-12 animate-pulse rounded bg-sand-deep" aria-hidden="true" />
        ) : (
          <span className="font-bold text-olive">{formatNumber(value)}</span>
        )}
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-[#efe8d8]"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
      >
        <div
          className={`h-2 rounded-full ${color}`}
          style={{ width: value > 0 ? `max(8px, ${percent}%)` : 0 }}
        />
      </div>
    </div>
  );
}

// 1234567 -> "1.2M", 250000 -> "250K" (bar labels only; the axis is narrow).
function compact(value) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(value % 1_000_000 ? 1 : 0)}M`;
  if (value >= 10_000) return `${Math.round(value / 1000)}K`;
  return formatNumber(value);
}

// Monthly bar chart. data: [{ month: "YYYY-MM", value }], oldest first.
// Oldest month on the left, current month on the right in terracotta (Figma).
export function ActivityChart({ data, loading = false, money = false }) {
  if (loading) {
    return <div className="h-[230px] w-full animate-pulse rounded-2xl bg-cream" aria-hidden="true" />;
  }
  if (!data.length) {
    return <p className="py-16 text-center text-sm text-stone">لا توجد بيانات شهرية بعد.</p>;
  }

  const max = Math.max(...data.map((entry) => entry.value), 0);
  const lastIndex = data.length - 1;

  return (
    <div dir="ltr" className="flex w-full items-end justify-center gap-3 sm:gap-[18px]">
      {data.map((entry, index) => {
        const height = max > 0 ? Math.max(6, (entry.value / max) * CHART_HEIGHT) : 6;
        return (
          <div key={entry.month} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
            <span
              className="text-[13px] font-bold text-olive"
              title={money ? `${formatNumber(entry.value)} ل.س` : undefined}
            >
              {money ? compact(entry.value) : formatNumber(entry.value)}
            </span>
            <div
              className={`w-full max-w-10 rounded-[10px] ${index === lastIndex ? "bg-terracotta" : "bg-sage"} ${
                entry.value === 0 ? "opacity-40" : ""
              }`}
              style={{ height }}
            />
            <span dir="rtl" className="text-[13px] font-medium whitespace-nowrap text-stone">
              {monthShortLabel(entry.month)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
