// Plans sorted by monthly price; the middle one is highlighted as in the design.
export function sortPlans(plans) {
  return [...(Array.isArray(plans) ? plans : [])].sort((a, b) => Number(a.monthlyPrice) - Number(b.monthlyPrice));
}

export function featuredIndex(count) {
  return count >= 3 ? 1 : count - 1;
}

// Rough price of one new item in the market, used only for the savings estimate.
export const NEW_ITEM_PRICE = 45000;
