import { STAT_TONES } from "./admin-styles";

// Overview stat card: icon tile, big number, label.
// tone: sage | peach | sand | rose | olive. `value` is shown as given (format it first).
function StatCard({ icon: Icon, label, value, tone = "sage", hint, loading = false, className = "" }) {
  return (
    <div
      className={`flex flex-col items-start gap-3 rounded-[20px] border border-sand bg-white p-6 ${className}`}
    >
      {Icon && (
        <span
          className={`flex h-[46px] w-[46px] items-center justify-center rounded-xl ${STAT_TONES[tone] ?? STAT_TONES.sage}`}
        >
          <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
        </span>
      )}
      {loading ? (
        <span className="mt-1 h-9 w-24 animate-pulse rounded-lg bg-sand-deep" aria-hidden="true" />
      ) : (
        <span className="font-title text-[34px] leading-tight font-bold text-olive">{value ?? "—"}</span>
      )}
      <span className="text-[15px] text-stone">{label}</span>
      {hint && <span className="text-xs text-stone/80">{hint}</span>}
    </div>
  );
}

export default StatCard;
