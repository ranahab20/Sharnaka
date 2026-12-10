// Small admin-only formatters and option lists (kept out of lib/*).

// Syrian month names, short form as in the Figma overview chart.
export const MONTHS_SHORT = [
  "كانون٢",
  "شباط",
  "آذار",
  "نيسان",
  "أيار",
  "حزيران",
  "تموز",
  "آب",
  "أيلول",
  "تشرين١",
  "تشرين٢",
  "كانون١",
];

// "2026-12" -> "كانون١". Unknown input is returned as is.
export function monthShortLabel(yearMonth) {
  const month = Number(String(yearMonth ?? "").split("-")[1]);
  return MONTHS_SHORT[month - 1] ?? String(yearMonth ?? "");
}

function yearMonth(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

// Month filter options (value "YYYY-MM"), newest first. The first one is "هذا الشهر".
export function recentMonthOptions(count = 12, now = new Date()) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
    return {
      value: yearMonth(date),
      label: index === 0 ? "هذا الشهر" : `${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`,
    };
  });
}

// Display numbers. The boxes search understands "#SH-1042" (box id 1042).
// Wrapped in Unicode LTR isolates so "#SH-20" keeps its order inside Arabic text.
const ltr = (text) => `\u2066${text}\u2069`;
export const boxNumber = (id) => (id ? ltr(`#SH-${id}`) : "—");
export const rentalNumber = (id) => (id ? ltr(`#R-${id}`) : "—");
export const orderNumber = (id) => (id ? ltr(`#P-${id}`) : "—");
