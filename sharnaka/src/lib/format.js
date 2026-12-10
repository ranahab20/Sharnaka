import { ASSET_ORIGIN } from "./config";
import placeholderImage from "../assets/placeholder.svg";

export const CURRENCY = "ل.س";
export const PLACEHOLDER_IMAGE = placeholderImage;

// Backend decimals arrive as strings. Returns a finite number or null.
export function toNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

// Latin digits with thousands separators: 150000 -> "150,000".
export function formatNumber(value) {
  const number = toNumber(value);
  if (number === null) return "—";
  return number.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

// 150000 or "150000.00" -> "150,000 ل.س". Empty or invalid -> "—".
export function formatPrice(value) {
  const number = toNumber(value);
  if (number === null) return "—";
  return `${formatNumber(number)} ${CURRENCY}`;
}

function toDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

// "14/12/2026" (day/month/year, Latin digits, matches the admin designs).
export function formatDate(value) {
  const date = toDate(value);
  if (!date) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

// "14/12/2026 15:30".
export function formatDateTime(value) {
  const date = toDate(value);
  if (!date) return "—";
  const time = date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${formatDate(date)} ${time}`;
}

// "14 كانون الأول 2026" style long date in Arabic month names.
export function formatDateLong(value) {
  const date = toDate(value);
  if (!date) return "—";
  return date.toLocaleDateString("ar-SY-u-nu-latn", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// Date -> "YYYY-MM-DD" for <input type="date"> and API date fields (local time).
export function toISODate(value) {
  const date = toDate(value);
  if (!date) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// Whole days between two dates (rental length). Returns 0 when invalid.
export function daysBetween(start, end) {
  const a = toDate(start);
  const b = toDate(end);
  if (!a || !b) return 0;
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.max(0, Math.round((utcB - utcA) / 86400000));
}

function monthsLabel(months) {
  if (months <= 0) return "أقل من شهر";
  if (months === 1) return "شهر واحد";
  if (months === 2) return "شهران";
  if (months <= 10) return `${months} أشهر`;
  return `${months} شهراً`;
}

function yearsLabel(years) {
  if (years === 1) return "سنة واحدة";
  if (years === 2) return "سنتان";
  if (years <= 10) return `${years} سنوات`;
  return `${years} سنة`;
}

// Birth date -> Arabic age, e.g. "4 سنوات", "سنتان", "8 أشهر".
export function ageFromBirthDate(birthDate, now = new Date()) {
  const birth = toDate(birthDate);
  if (!birth) return "—";
  let months =
    (now.getFullYear() - birth.getFullYear()) * 12 +
    (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months -= 1;
  if (months < 0) return "—";
  if (months < 12) return monthsLabel(months);
  return yearsLabel(Math.floor(months / 12));
}

// Image path from the API ("/uploads/..." or { imageUrl }) -> absolute URL.
// Falls back to a local placeholder when there is no image.
export function imageUrl(path) {
  const value = typeof path === "string" ? path : path?.imageUrl;
  if (!value) return PLACEHOLDER_IMAGE;
  if (/^(https?:|data:|blob:)/i.test(value)) return value;
  return `${ASSET_ORIGIN}${value.startsWith("/") ? "" : "/"}${value}`;
}

// First image of an item ({ images: [{ imageUrl }] }) or the placeholder.
export function firstImageUrl(item) {
  return imageUrl(item?.images?.[0]);
}

// A box's deliveryAddress -> "governorate - area، detailed address", or "" when there is none.
// The detailed address may already start with the governorate (copied from the profile).
export function formatDeliveryAddress(address) {
  if (!address) return "";
  const place = [address.governorate, address.area].filter(Boolean).join(" - ");
  const detail = address.detailedAddress?.trim() ?? "";
  if (!place) return detail;
  if (!detail || (address.governorate && detail.startsWith(address.governorate))) return detail || place;
  return `${place}، ${detail}`;
}
