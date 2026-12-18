export const sellerStatusKeys = {
  detail: (userId: string) => ["account", "seller-status", userId] as const,
};
