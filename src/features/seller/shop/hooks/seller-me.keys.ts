export const sellerMeKeys = {
  detail: (userId: string) => ["account", "seller-me", userId] as const,
  mediaAccess: () => ["account", "seller-me", "media-access"] as const,
  mediaLink: () => ["account", "seller-me", "media-link"] as const,
  updateShop: () => ["account", "seller-me", "update-shop"] as const,
};
