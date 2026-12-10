import { SIZE_LABELS } from "../../../lib/labels";
import { toNumber } from "../../../lib/format";

// The child table has no gender, weight or shoe size columns. They live in
// child.stylePrefs, next to the seed keys: { gender, colors, styles }.
// Extra keys used by the frontend: weight (kg), shoeSize (EU), clothingSize
// (SIZE_*), sensitiveSkin (bool), measuredAt (YYYY-MM-DD).

export const GENDER_OPTIONS = [
  { value: "boy", label: "ولد" },
  { value: "girl", label: "بنت" },
];

export const STYLE_OPTIONS = [
  { value: "casual", label: "ملابس يومية مريحة" },
  { value: "occasion", label: "أطقم المناسبات" },
  { value: "organic", label: "ملابس قطنية عضوية" },
  { value: "sporty", label: "رياضي" },
  { value: "classic", label: "كلاسيكي" },
  { value: "dresses", label: "فساتين" },
];

export const SHOE_SIZES = [18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35];

const STYLE_LABELS = Object.fromEntries(STYLE_OPTIONS.map((option) => [option.value, option.label]));

export function prefsOf(child) {
  const prefs = child?.stylePrefs;
  return prefs && typeof prefs === "object" && !Array.isArray(prefs) ? prefs : {};
}

export function genderOf(child) {
  const gender = prefsOf(child).gender;
  return gender === "girl" || gender === "boy" ? gender : null;
}

export function genderLabel(child) {
  const gender = genderOf(child);
  if (gender === "girl") return "بنت";
  if (gender === "boy") return "ولد";
  return null;
}

export function styleLabel(value) {
  return STYLE_LABELS[value] ?? value;
}

export function clothingSizeLabel(child) {
  const size = prefsOf(child).clothingSize;
  return size ? SIZE_LABELS[size] ?? size : null;
}

export function weightOf(child) {
  return toNumber(prefsOf(child).weight);
}

export function shoeSizeOf(child) {
  return toNumber(prefsOf(child).shoeSize);
}

// Suggests a clothing size (SIZE_*) from the birth date, used as a default.
export function suggestedSizeFromBirthDate(birthDate, now = new Date()) {
  const birth = birthDate ? new Date(birthDate) : null;
  if (!birth || Number.isNaN(birth.getTime())) return "";
  const months =
    (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  if (months < 0) return "";
  if (months < 3) return "SIZE_0_3M";
  if (months < 6) return "SIZE_3_6M";
  if (months < 9) return "SIZE_6_9M";
  if (months < 12) return "SIZE_9_12M";
  if (months < 18) return "SIZE_12_18M";
  if (months < 24) return "SIZE_18_24M";
  const years = Math.floor(months / 12);
  const steps = [2, 3, 4, 5, 6, 7, 8, 10, 12, 14, 16];
  const match = steps.filter((step) => step <= years).pop() ?? 2;
  return `SIZE_${match}Y`;
}
