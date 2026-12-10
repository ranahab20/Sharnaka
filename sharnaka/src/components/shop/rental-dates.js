// Rental dates are whole UTC days written as "YYYY-MM-DD", like the backend.
// Compare them as strings; never as local Date objects.

export const MAX_RENTAL_DAYS = 14;
export const AVAILABILITY_WINDOW_DAYS = 90;

const DAY_MS = 24 * 60 * 60 * 1000;

// "2026-12-10T00:00:00.000Z" or a Date -> "2026-12-10".
export function toDay(value) {
  if (!value) return "";
  if (typeof value === "string") return value.slice(0, 10);
  return value.toISOString().slice(0, 10);
}

// Today's UTC day, as the backend sees it.
export function todayDay() {
  return new Date().toISOString().slice(0, 10);
}

export function addDays(day, count) {
  const time = Date.parse(`${day}T00:00:00Z`) + count * DAY_MS;
  return new Date(time).toISOString().slice(0, 10);
}

// Both ends count: the 15th to the 15th is one day (backend countRentalDays).
export function rentalDays(start, end) {
  if (!start || !end) return 0;
  const diff = Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / DAY_MS);
  return diff < 0 ? 0 : diff + 1;
}

// True when day falls inside any booked range (inclusive).
export function isBooked(day, booked = []) {
  return booked.some((range) => toDay(range.startDate) <= day && day <= toDay(range.endDate));
}

// True when [start, end] overlaps any booked range.
export function rangeHasBooking(start, end, booked = []) {
  return booked.some((range) => toDay(range.startDate) <= end && start <= toDay(range.endDate));
}

// 1 -> "يوم واحد", 2 -> "يومان", 3 -> "3 أيام", 11 -> "11 يوماً".
export function daysLabel(count) {
  if (count === 1) return "يوم واحد";
  if (count === 2) return "يومان";
  if (count >= 3 && count <= 10) return `${count} أيام`;
  return `${count} يوماً`;
}

// "2026-12-15" -> "15/12/2026".
export function formatDay(day) {
  const value = toDay(day);
  if (!value) return "—";
  const [year, month, date] = value.split("-");
  return `${date}/${month}/${year}`;
}
