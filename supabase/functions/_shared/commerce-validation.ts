export type PaymentRecord = { amount: number | string; currency: string | null; status: string | null; transaction_id: string | null; metadata?: unknown; gateway_order_id?: string | null; provider_order_id?: string | null };
export function storedOrderId(record: PaymentRecord): string | null {
  const meta = record.metadata && typeof record.metadata === "object" && !Array.isArray(record.metadata) ? record.metadata as Record<string,unknown> : {};
  const id = meta.razorpay_order_id ?? record.gateway_order_id ?? record.provider_order_id ?? (record.status === "pending" ? record.transaction_id : null);
  return typeof id === "string" && /^order_[A-Za-z0-9]+$/.test(id) ? id : null;
}
export function validPaymentIdentifiers(order: unknown, payment: unknown, signature: unknown): boolean {
  return typeof order === "string" && /^order_[A-Za-z0-9]+$/.test(order) && typeof payment === "string" && /^pay_[A-Za-z0-9]+$/.test(payment) && typeof signature === "string" && /^[a-f0-9]{64}$/i.test(signature);
}
export function capturedPaymentMatches(gateway: any, record: PaymentRecord, orderId: string, paymentId: string): boolean {
  const amount = Number(record.amount);
  return Number.isFinite(amount) && amount > 0 && Number.isSafeInteger(Math.round(amount * 100)) && gateway?.id === paymentId && gateway?.order_id === orderId && gateway?.status === "captured" && gateway?.amount === Math.round(amount * 100) && gateway?.currency === record.currency && (gateway?.amount_refunded ?? 0) === 0;
}
export function isEnrollmentActive(record: any, now: number): boolean {
  if (!record || record.is_active === false || (record.status != null && record.status !== "active")) return false;
  if (record.is_active !== true && record.status !== "active") return false;
  if (record.expires_at) { const expires = Date.parse(record.expires_at); if (!Number.isFinite(expires) || expires <= now) return false; }
  return true;
}
export function isUnlocked(unlock: unknown, now: number): boolean {
  if (unlock == null || unlock === "") return true;
  const date = typeof unlock === "string" ? Date.parse(unlock) : NaN;
  return Number.isFinite(date) && date <= now;
}
