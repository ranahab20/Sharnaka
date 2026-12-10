import api from "./axios";

// Mock wallet top-up (needs ENABLE_MOCK_PAYMENTS=true on the backend).
// All functions return the payload.

export function createIdempotencyKey() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

// { amount, idempotencyKey } -> payment (PENDING)
export const createTopUp = ({ amount, idempotencyKey }) =>
  api.post("/payments/mock/top-up", { amount: Number(amount), idempotencyKey });

// Credits the wallet.
export const mockConfirmPayment = (paymentId) => api.post(`/payments/${paymentId}/mock-confirm`);

// Creates and confirms a top-up in one go.
// Accepts an amount, or { amount, idempotencyKey } to reuse a key on retry.
// -> { payment, confirmation }
export async function topUpWallet(input) {
  const { amount, idempotencyKey } =
    typeof input === "object" && input !== null ? input : { amount: input };
  const payment = await createTopUp({
    amount,
    idempotencyKey: idempotencyKey || createIdempotencyKey(),
  });
  const paymentId = payment?.id ?? payment?.payment?.id;
  if (!paymentId) throw new Error("Top-up did not return a payment id");
  if (payment?.status === "PAID") return { payment, confirmation: null };
  const confirmation = await mockConfirmPayment(paymentId);
  return { payment, confirmation };
}
