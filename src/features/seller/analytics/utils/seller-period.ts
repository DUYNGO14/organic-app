export type SellerPeriodKind = 'day' | 'week' | 'month';
export type SellerPeriod = { from: number; to: number; label: string };
export const SELLER_DAY = 86400000;
const OFFSET = 7 * 3600000;
const vietnamDate = (value: number) => new Date(value + OFFSET);
export const sellerDayStart = (value: number) => Math.floor((value + OFFSET) / SELLER_DAY) * SELLER_DAY - OFFSET;
const label = (value: number) => new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' }).format(value);
export function sellerPeriod(kind: SellerPeriodKind, anchor: number): SellerPeriod {
  const date = vietnamDate(anchor);
  let from = sellerDayStart(anchor), to = from + SELLER_DAY;
  if (kind === 'week') { from -= ((date.getUTCDay() + 6) % 7) * SELLER_DAY; to = from + 7 * SELLER_DAY; }
  if (kind === 'month') {
    from = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1) - OFFSET;
    to = Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1) - OFFSET;
  }
  return { from, to, label: kind === 'day' ? label(from) : `${label(from)} – ${label(to - 1)}` };
}
export function shiftSellerPeriod(kind: SellerPeriodKind, anchor: number, offset: number) {
  const period = sellerPeriod(kind, anchor), date = vietnamDate(period.from);
  return kind === 'month' ? Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1) - OFFSET
    : period.from + offset * SELLER_DAY * (kind === 'week' ? 7 : 1);
}
export function previousSellerPeriod(kind: SellerPeriodKind, anchor: number, now: number) {
  const current = sellerPeriod(kind, anchor), previous = sellerPeriod(kind, shiftSellerPeriod(kind, anchor, -1));
  if (now >= current.to) return previous;
  return { ...previous, to: Math.min(previous.to, previous.from + Math.max(0, Math.min(now, current.to) - current.from)) };
}
