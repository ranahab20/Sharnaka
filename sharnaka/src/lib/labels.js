// Arabic labels for every backend enum (api-contract.md section 1 and the Prisma enums).
// Values are the exact backend strings. Use getLabel / statusLabel for safe lookups.

// ---------- Sizes (ChildClothingSize) ----------
export const SIZES = [
  "SIZE_0_3M",
  "SIZE_3_6M",
  "SIZE_6_9M",
  "SIZE_9_12M",
  "SIZE_12_18M",
  "SIZE_18_24M",
  "SIZE_2Y",
  "SIZE_3Y",
  "SIZE_4Y",
  "SIZE_5Y",
  "SIZE_6Y",
  "SIZE_7Y",
  "SIZE_8Y",
  "SIZE_10Y",
  "SIZE_12Y",
  "SIZE_14Y",
  "SIZE_16Y",
];

export const SIZE_LABELS = {
  SIZE_0_3M: "0-3 أشهر",
  SIZE_3_6M: "3-6 أشهر",
  SIZE_6_9M: "6-9 أشهر",
  SIZE_9_12M: "9-12 شهراً",
  SIZE_12_18M: "12-18 شهراً",
  SIZE_18_24M: "18-24 شهراً",
  SIZE_2Y: "2 سنوات",
  SIZE_3Y: "3 سنوات",
  SIZE_4Y: "4 سنوات",
  SIZE_5Y: "5 سنوات",
  SIZE_6Y: "6 سنوات",
  SIZE_7Y: "7 سنوات",
  SIZE_8Y: "8 سنوات",
  SIZE_10Y: "10 سنوات",
  SIZE_12Y: "12 سنة",
  SIZE_14Y: "14 سنة",
  SIZE_16Y: "16 سنة",
};

// ---------- Conditions (ClothingCondition) ----------
export const CONDITIONS = ["NEW", "LIKE_NEW", "GOOD", "FAIR"];

export const CONDITION_LABELS = {
  NEW: "جديدة",
  LIKE_NEW: "كالجديدة",
  GOOD: "بحالة جيدة",
  FAIR: "بحالة مقبولة",
};

// ---------- Categories ----------
export const CATEGORIES = [
  "girls",
  "boys",
  "newborn",
  "shoes",
  "accessories",
  "occasion",
];

export const CATEGORY_LABELS = {
  girls: "بنات",
  boys: "أولاد",
  newborn: "حديثو الولادة",
  shoes: "أحذية",
  accessories: "إكسسوارات",
  occasion: "ملابس المناسبات",
};

// ---------- Colours ----------
// `swatch` is a CSS background value (multi uses a gradient).
export const COLORS = [
  "white",
  "black",
  "pink",
  "blue",
  "green",
  "beige",
  "red",
  "yellow",
  "multi",
];

export const COLOR_META = {
  white: { label: "أبيض", hex: "#FFFFFF", swatch: "#FFFFFF" },
  black: { label: "أسود", hex: "#1F1F1F", swatch: "#1F1F1F" },
  pink: { label: "وردي", hex: "#F4A7B9", swatch: "#F4A7B9" },
  blue: { label: "أزرق", hex: "#6B9BD1", swatch: "#6B9BD1" },
  green: { label: "أخضر", hex: "#8B9679", swatch: "#8B9679" },
  beige: { label: "بيج", hex: "#E8D9C0", swatch: "#E8D9C0" },
  red: { label: "أحمر", hex: "#D9534F", swatch: "#D9534F" },
  yellow: { label: "أصفر", hex: "#F2C94C", swatch: "#F2C94C" },
  multi: {
    label: "متعدد الألوان",
    hex: null,
    swatch:
      "conic-gradient(#F4A7B9, #F2C94C, #8B9679, #6B9BD1, #D9534F, #F4A7B9)",
  },
};

export const COLOR_LABELS = Object.fromEntries(
  Object.entries(COLOR_META).map(([key, meta]) => [key, meta.label]),
);

// ---------- Other simple enums ----------
export const CART_ITEM_TYPE_LABELS = {
  PURCHASE: "شراء",
  RENTAL: "إيجار",
  SUBSCRIPTION: "اشتراك",
};

export const ROLE_LABELS = {
  PARENT: "ولي أمر",
  ADMIN: "مدير",
};

export const WALLET_TRANSACTION_TYPE_LABELS = {
  CREDIT: "إيداع",
  DEBIT: "خصم",
};

export const REFERENCE_TYPE_LABELS = {
  SUBSCRIPTION: "اشتراك",
  PURCHASE: "شراء",
  RENTAL: "إيجار",
  TRADE_IN: "بيع قطعة",
  WALLET_TOP_UP: "شحن المحفظة",
  CHECKOUT: "طلب دفع",
};

// Allowed values for plan duration (backend: 6, 12 or 24 months).
export const PLAN_DURATIONS = [6, 12, 24];

// ---------- Statuses ----------
// Each status has an Arabic label and a tone. Tones map to StatusPill colours:
// warning (peach), info (sage), success (dark olive), danger (rose), neutral (sand).
export const STATUS = {
  subscription: {
    PENDING: { label: "بانتظار الدفع", tone: "warning" },
    ACTIVE: { label: "فعّال", tone: "success" },
    PAUSED: { label: "متوقف مؤقتاً", tone: "info" },
    CANCELLED: { label: "ملغى", tone: "danger" },
    EXPIRED: { label: "منتهي", tone: "neutral" },
  },
  box: {
    PREPARING: { label: "قيد التجهيز", tone: "warning" },
    SHIPPED: { label: "في الطريق", tone: "info" },
    DELIVERED: { label: "تم التسليم", tone: "success" },
    RETURNED: { label: "تم الإرجاع", tone: "neutral" },
  },
  rental: {
    PENDING: { label: "محجوز", tone: "warning" },
    ACTIVE: { label: "مع العميلة", tone: "info" },
    RETURNED: { label: "تم الإرجاع", tone: "success" },
    OVERDUE: { label: "تأخير إرجاع", tone: "danger" },
    CANCELLED: { label: "ملغى", tone: "neutral" },
  },
  // OrderStatus, used by purchases.
  order: {
    PENDING: { label: "بانتظار الدفع", tone: "warning" },
    PAID: { label: "مدفوع", tone: "info" },
    SHIPPED: { label: "تم الشحن", tone: "info" },
    DELIVERED: { label: "تم التسليم", tone: "success" },
    CANCELLED: { label: "ملغى", tone: "danger" },
  },
  checkout: {
    PENDING: { label: "بانتظار الدفع", tone: "warning" },
    PAID: { label: "مدفوع", tone: "success" },
    EXPIRED: { label: "منتهي الصلاحية", tone: "neutral" },
    CANCELLED: { label: "ملغى", tone: "danger" },
  },
  tradeIn: {
    PENDING: { label: "قيد المراجعة", tone: "warning" },
    INSPECTING: { label: "قيد الفحص", tone: "info" },
    APPROVED: { label: "مقبول", tone: "success" },
    REJECTED: { label: "مرفوض", tone: "danger" },
  },
  exchange: {
    PENDING: { label: "قيد المراجعة", tone: "warning" },
    APPROVED: { label: "موافق عليه", tone: "info" },
    REJECTED: { label: "مرفوض", tone: "danger" },
    COMPLETED: { label: "مكتمل", tone: "success" },
  },
  payment: {
    PENDING: { label: "قيد الانتظار", tone: "warning" },
    PAID: { label: "مدفوع", tone: "success" },
    FAILED: { label: "فشل الدفع", tone: "danger" },
  },
  monthlyPayment: {
    PENDING: { label: "مستحق", tone: "warning" },
    PAID: { label: "مدفوع", tone: "success" },
  },
  cleaning: {
    IN_PROGRESS: { label: "قيد التنظيف", tone: "warning" },
    COMPLETED: { label: "مكتمل", tone: "success" },
    FAILED: { label: "فشل", tone: "danger" },
  },
  clothing: {
    AVAILABLE: { label: "متاحة", tone: "success" },
    IN_BOX: { label: "في بوكس", tone: "info" },
    RENTED: { label: "مؤجرة", tone: "info" },
    SOLD: { label: "مباعة", tone: "neutral" },
    CLEANING: { label: "قيد التنظيف", tone: "warning" },
    DAMAGED: { label: "تالفة", tone: "danger" },
  },
  pickup: {
    PENDING: { label: "بانتظار الجدولة", tone: "warning" },
    SCHEDULED: { label: "مجدول", tone: "info" },
    COMPLETED: { label: "مكتمل", tone: "success" },
    CANCELLED: { label: "ملغى", tone: "neutral" },
  },
  shipment: {
    PENDING: { label: "قيد التجهيز", tone: "warning" },
    SHIPPED: { label: "تم الشحن", tone: "info" },
    DELIVERED: { label: "تم التسليم", tone: "success" },
  },
  inventoryHold: {
    ACTIVE: { label: "محجوز مؤقتاً", tone: "warning" },
    CONSUMED: { label: "مستخدم", tone: "success" },
    EXPIRED: { label: "منتهي", tone: "neutral" },
    RELEASED: { label: "محرر", tone: "neutral" },
  },
};

// Plain label maps per status group, e.g. STATUS_LABELS.box.PREPARING.
export const STATUS_LABELS = Object.fromEntries(
  Object.entries(STATUS).map(([group, values]) => [
    group,
    Object.fromEntries(
      Object.entries(values).map(([key, meta]) => [key, meta.label]),
    ),
  ]),
);

// ---------- Helpers ----------
export function getLabel(map, value, fallback) {
  if (value === null || value === undefined || value === "") {
    return fallback ?? "—";
  }
  return map?.[value] ?? fallback ?? String(value);
}

export function statusLabel(group, value) {
  return STATUS[group]?.[value]?.label ?? (value ? String(value) : "—");
}

export function statusTone(group, value) {
  return STATUS[group]?.[value]?.tone ?? "neutral";
}

// Turns a label map into [{ value, label }] for <select> elements.
export function toOptions(labelMap, order) {
  const keys = order ?? Object.keys(labelMap);
  return keys.map((value) => ({ value, label: labelMap[value] ?? value }));
}

// Brand, category and colour of a trade-in as display labels. Missing fields are skipped,
// so older trade-ins without them give an empty list.
export function tradeInAttributes(tradeIn) {
  return [
    tradeIn?.brand?.trim(),
    tradeIn?.category ? getLabel(CATEGORY_LABELS, tradeIn.category) : null,
    tradeIn?.color ? getLabel(COLOR_LABELS, tradeIn.color) : null,
  ].filter(Boolean);
}

export function statusOptions(group) {
  return Object.entries(STATUS[group] ?? {}).map(([value, meta]) => ({
    value,
    label: meta.label,
  }));
}

export const SIZE_OPTIONS = toOptions(SIZE_LABELS, SIZES);
export const CONDITION_OPTIONS = toOptions(CONDITION_LABELS, CONDITIONS);
export const CATEGORY_OPTIONS = toOptions(CATEGORY_LABELS, CATEGORIES);
export const COLOR_OPTIONS = COLORS.map((value) => ({
  value,
  label: COLOR_META[value].label,
  swatch: COLOR_META[value].swatch,
}));
