import { firstImageUrl, formatNumber, toNumber } from "../../lib/format";
import { CATEGORY_LABELS, CONDITION_LABELS, SIZE_LABELS, getLabel } from "../../lib/labels";

// Catalog Item from the API -> props for ProductCard / ProductCard2.
// mode "buy" uses salePrice, mode "rent" uses rentPrice (per day).
export function toCardProduct(item, { mode = "buy" } = {}) {
  const salePrice = toNumber(item?.salePrice) ?? 0;
  const rentPrice = toNumber(item?.rentPrice) ?? 0;
  const isRental = mode === "rent";
  const price = isRental ? rentPrice : salePrice;

  return {
    id: item.id,
    title: item.name || "قطعة بدون اسم",
    brand: item.brand || "",
    image: firstImageUrl(item),
    ageGroup: getLabel(SIZE_LABELS, item.size, ""),
    sizeBadge: getLabel(SIZE_LABELS, item.size, ""),
    category: item.category,
    categoryLabel: getLabel(CATEGORY_LABELS, item.category, ""),
    conditionBadge: getLabel(CONDITION_LABELS, item.condition, ""),
    color: item.color,
    status: item.status,
    salePrice,
    rentPrice,
    price: formatNumber(price),
    rawPrice: price,
    isRental,
    rentalNote: isRental ? "لليوم الواحد" : null,
  };
}

// Buy: AVAILABLE with a sale price. Rent: AVAILABLE or RENTED with a rent price
// (a RENTED item can still be booked for later dates).
export function canBuy(item) {
  return item?.status === "AVAILABLE" && (toNumber(item?.salePrice) ?? 0) > 0;
}

export function canRent(item) {
  return (
    (item?.status === "AVAILABLE" || item?.status === "RENTED") &&
    (toNumber(item?.rentPrice) ?? 0) > 0
  );
}

// Arabic reason why an item cannot be bought, or null when it can.
export function buyBlockReason(item) {
  if (!item) return null;
  if (item.status !== "AVAILABLE") {
    if (item.status === "SOLD") return "تم بيع هذه القطعة.";
    if (item.status === "RENTED") return "هذه القطعة مؤجرة حالياً.";
    return "هذه القطعة غير متاحة حالياً.";
  }
  if ((toNumber(item.salePrice) ?? 0) <= 0) return "هذه القطعة متاحة للإيجار فقط.";
  return null;
}
