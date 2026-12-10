// Central react-query keys. Each resource has a root key, so invalidating the
// root (e.g. ["purchases"]) refreshes every list and detail under it.
//
// Hook return convention (see src/hooks/*):
//   - paginated list hooks return { items, meta } (through normalizeList)
//   - other queries return the API payload as is (object or array)

const p = (params) => params ?? {};
const id = (value) => String(value);

export const qk = {
  profile: ["profile"],
  wallet: ["wallet"],
  walletTransactions: (params) => ["wallet", "transactions", p(params)],

  children: ["children"],
  child: (childId) => ["children", id(childId)],

  catalog: ["catalog"],
  catalogItems: (params) => ["catalog", "items", p(params)],
  catalogItem: (itemId) => ["catalog", "item", id(itemId)],
  availability: (itemId) => ["catalog", "availability", id(itemId)],
  facets: (params) => ["catalog", "facets", p(params)],
  plans: ["catalog", "plans"],

  cart: ["cart"],

  checkouts: ["checkout"],
  checkout: (checkoutId) => ["checkout", "detail", id(checkoutId)],
  myCheckouts: (params) => ["checkout", "mine", p(params)],

  deliveryAreas: ["delivery-areas"],

  purchases: ["purchases"],
  myPurchases: (params) => ["purchases", "list", p(params)],
  purchase: (purchaseId) => ["purchases", "detail", id(purchaseId)],

  rentals: ["rentals"],
  myRentals: (params) => ["rentals", "mine", p(params)],

  subscriptions: ["subscriptions"],
  mySubscriptions: (params) => ["subscriptions", "list", p(params)],
  subscription: (subscriptionId) => ["subscriptions", "detail", id(subscriptionId)],

  boxes: ["boxes"],
  myBoxes: (params) => ["boxes", "list", p(params)],
  box: (boxId) => ["boxes", "detail", id(boxId)],
  boxShipping: (boxId) => ["boxes", "shipping", id(boxId)],

  exchanges: ["exchanges"],
  myExchanges: (params) => ["exchanges", "list", p(params)],
  exchange: (exchangeId) => ["exchanges", "detail", id(exchangeId)],

  tradeIns: ["trade-in"],
  myTradeIns: ["trade-in", "mine"],

  admin: {
    all: ["admin"],
    stats: ["admin", "stats"],
    users: (params) => ["admin", "users", p(params)],
    children: (params) => ["admin", "children", p(params)],
    team: ["admin", "team"],
    subscriptions: (params) => ["admin", "subscriptions", p(params)],
    purchases: (params) => ["admin", "purchases", p(params)],
    tradeIns: (params) => ["admin", "trade-ins", p(params)],
    tradeIn: (tradeInId) => ["admin", "trade-ins", "detail", id(tradeInId)],
    boxes: (params) => ["admin", "boxes", p(params)],
    pickupRequests: ["admin", "pickup-requests"],
    availableItems: (params) => ["admin", "available-items", p(params)],
    rentals: (params) => ["admin", "rentals", p(params)],
    plans: ["admin", "plans"],
    clothing: (params) => ["admin", "clothing", p(params)],
    clothingItem: (itemId) => ["admin", "clothing", "detail", id(itemId)],
    deliveryAreas: ["admin", "delivery-areas"],
    exchanges: (params) => ["admin", "exchanges", p(params)],
    cleaning: (params) => ["admin", "cleaning", p(params)],
    cleaningRecord: (recordId) => ["admin", "cleaning", "detail", id(recordId)],
  },
};

// Root keys for the admin groups, for prefix invalidation.
export const adminRoot = (group) => ["admin", group];
