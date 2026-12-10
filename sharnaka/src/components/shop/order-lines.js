import { firstImageUrl, toNumber } from "../../lib/format";
import { CONDITION_LABELS, SIZE_LABELS, getLabel } from "../../lib/labels";
import { daysLabel, formatDay, rentalDays, toDay } from "./rental-dates";

// Cart and checkout lines in one display shape:
// { key, id, type, itemId, title, brand, image, size, condition, startDate, endDate,
//   days, planName, childName, price }

function clothingFields(item) {
  return {
    itemId: item?.id ?? null,
    title: item?.name || "قطعة",
    brand: item?.brand || "",
    image: firstImageUrl(item),
    size: item?.size ? getLabel(SIZE_LABELS, item.size) : "",
    condition: item?.condition ? getLabel(CONDITION_LABELS, item.condition) : "",
  };
}

function subscriptionFields(plan, child) {
  return {
    itemId: null,
    title: plan?.name ? `اشتراك ${plan.name}` : "اشتراك صندوق",
    brand: "",
    image: null,
    planName: plan?.name ?? "",
    childName: child?.name ?? "",
    itemsCount: plan?.itemsCount ?? null,
    durationMonths: plan?.durationMonths ?? null,
  };
}

// GET /cart items -> lines.
export function cartLines(cart) {
  return (cart?.items ?? []).map((line) => {
    const base =
      line.type === "SUBSCRIPTION" ? subscriptionFields(line.plan, line.child) : clothingFields(line.clothingItem);
    return {
      ...base,
      key: `cart-${line.id}`,
      id: line.id,
      type: line.type,
      startDate: line.startDate,
      endDate: line.endDate,
      days: line.rentalDays,
      unitPrice: line.type === "RENTAL" ? toNumber(line.clothingItem?.rentPrice) : null,
      price: toNumber(line.totalPrice ?? line.unitPrice) ?? 0,
    };
  });
}

// GET /checkout/:id -> lines.
export function checkoutLines(checkout) {
  const purchases = (checkout?.purchases ?? []).map((purchase) => ({
    ...clothingFields(purchase.clothingItem),
    key: `purchase-${purchase.id}`,
    id: purchase.id,
    type: "PURCHASE",
    price: toNumber(purchase.price) ?? 0,
  }));
  const rentals = (checkout?.rentals ?? []).map((rental) => ({
    ...clothingFields(rental.clothingItem),
    key: `rental-${rental.id}`,
    id: rental.id,
    type: "RENTAL",
    startDate: rental.startDate,
    endDate: rental.endDate,
    price: toNumber(rental.price) ?? 0,
  }));
  const subscriptions = (checkout?.subscriptions ?? []).map((subscription) => ({
    ...subscriptionFields(subscription.plan, subscription.child),
    key: `subscription-${subscription.id}`,
    id: subscription.id,
    type: "SUBSCRIPTION",
    price: toNumber(subscription.plan?.monthlyPrice) ?? 0,
  }));
  return [...purchases, ...rentals, ...subscriptions];
}

// Short Arabic detail line for a cart or checkout line.
export function lineDetail(line) {
  if (line.type === "RENTAL") {
    const period = `${formatDay(line.startDate)} - ${formatDay(line.endDate)}`;
    const days = line.days || rentalDays(toDay(line.startDate), toDay(line.endDate));
    return days ? `إيجار: ${period} (${daysLabel(days)})` : `إيجار: ${period}`;
  }
  if (line.type === "SUBSCRIPTION") {
    return [line.childName && `للطفل: ${line.childName}`, "الدفعة الأولى (شهر واحد)"].filter(Boolean).join(" · ");
  }
  return line.size ? `المقاس: ${line.size}` : "";
}

export const hasPurchase = (lines) => lines.some((line) => line.type === "PURCHASE");
export const hasRental = (lines) => lines.some((line) => line.type === "RENTAL");
