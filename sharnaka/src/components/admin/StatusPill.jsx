import { statusLabel, statusTone } from "../../lib/labels";
import { PILL_TONES } from "./admin-styles";

// Status badge. Two ways to use it:
//   <StatusPill group="box" status={box.status} />   (label and colour from labels.js)
//   <StatusPill tone="danger">مشكلة بالقياس</StatusPill>
// tone: warning | info | success | danger | neutral.
function StatusPill({ group, status, tone, children, className = "" }) {
  const resolvedTone = tone ?? (group ? statusTone(group, status) : "neutral");
  const text = children ?? (group ? statusLabel(group, status) : status);
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-[5px] text-[13px] font-medium whitespace-nowrap ${PILL_TONES[resolvedTone] ?? PILL_TONES.neutral} ${className}`}
    >
      {text}
    </span>
  );
}

export default StatusPill;
