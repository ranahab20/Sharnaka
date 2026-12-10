import api from "./axios";
import { cleanParams } from "./normalize";

// params: page, limit, type ("CREDIT" | "DEBIT")
// -> { data: [{ id, type, amount, refType, refId, description, createdAt }], pagination }
export const getWalletTransactions = (params = {}) =>
  api.get("/wallet/transactions", { params: cleanParams(params) });
