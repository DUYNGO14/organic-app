

export const SELLER_DAY = 86400000;

export const OFFSET = 7 * 3600000;

export const sellerDayStart = (value: number) => Math.floor((value + OFFSET) / SELLER_DAY) * SELLER_DAY - OFFSET;
