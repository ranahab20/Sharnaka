// Lists come back in three shapes:
//   { data: [...], meta }          (catalog, rentals, clothing-item, new routes)
//   { data: [...], pagination }    (boxes, subscriptions, wallet transactions)
//   { purchases: [...], pagination } (purchases)
// or as a plain array. normalizeList always returns { items, meta }.

const EMPTY_META = { total: 0, page: 1, limit: 0, totalPages: 1 };

function toInt(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

export function normalizeList(payload) {
  if (!payload) return { items: [], meta: { ...EMPTY_META } };

  if (Array.isArray(payload)) {
    return {
      items: payload,
      meta: { total: payload.length, page: 1, limit: payload.length, totalPages: 1 },
    };
  }

  const items =
    [payload.data, payload.purchases, payload.items, payload.rows].find(Array.isArray) ?? [];
  const raw = payload.meta ?? payload.pagination ?? {};
  const total = toInt(raw.total ?? raw.totalItems ?? raw.count, items.length);
  const limit = toInt(raw.limit ?? raw.perPage ?? raw.pageSize, items.length);
  const totalPages = toInt(
    raw.totalPages ?? raw.pages ?? raw.lastPage,
    limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1,
  );

  return {
    items,
    meta: { total, page: toInt(raw.page ?? raw.currentPage, 1), limit, totalPages },
  };
}

// Drops empty values from query params ("", null, undefined), so filters
// with no selection are not sent to the backend.
export function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== "" && value !== null && value !== undefined,
    ),
  );
}
