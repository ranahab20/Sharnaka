// Limits match the backend: 1-5 images, JPEG/PNG/WebP, 5 MB each, description up to 1000 chars.
export const MAX_IMAGES = 5;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_DESCRIPTION = 1000;

// The API has no type or brand field, so both go into the description text.
export const ITEM_TYPES = [
  { value: "overall", label: "أوفرول" },
  { value: "dress", label: "فستان" },
  { value: "jacket", label: "جاكيت" },
  { value: "set", label: "طقم كامل" },
  { value: "other", label: "قطعة أخرى" },
];

export const CONDITION_HINTS = {
  NEW: "مع البطاقة الأصلية أو بدون أي أثر استخدام",
  LIKE_NEW: "استخدام خفيف جداً، ألوان زاهية ونظيفة",
  GOOD: "استخدام معتدل بدون بقع أو تمزق",
  FAIR: "آثار استخدام واضحة لكنها سليمة",
};

export function buildDescription({ typeLabel, brand, childName, notes }) {
  const parts = [];
  if (typeLabel) parts.push(`النوع: ${typeLabel}`);
  if (brand.trim()) parts.push(`الماركة: ${brand.trim()}`);
  if (childName) parts.push(`من خزانة: ${childName}`);
  const head = parts.join(" | ");
  const body = notes.trim();
  return [head, body].filter(Boolean).join("\n").slice(0, MAX_DESCRIPTION);
}

// Splits picked files into accepted ones and Arabic error messages.
export function checkImages(files, alreadyPicked) {
  const accepted = [];
  const problems = [];
  for (const file of files) {
    if (alreadyPicked + accepted.length >= MAX_IMAGES) {
      problems.push(`يمكنك رفع ${MAX_IMAGES} صور كحد أقصى.`);
      break;
    }
    if (!IMAGE_TYPES.includes(file.type)) {
      problems.push(`"${file.name}": الصيغ المقبولة JPG أو PNG أو WebP.`);
    } else if (file.size > MAX_IMAGE_BYTES) {
      problems.push(`"${file.name}": حجم الصورة أكبر من 5 ميغابايت.`);
    } else {
      accepted.push(file);
    }
  }
  return { accepted, problems };
}
