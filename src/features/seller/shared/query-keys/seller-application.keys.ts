export const sellerApplicationKeys = {
  all: (userId: string) => ["account", "seller-applications", userId] as const,
  infiniteHistory: (userId: string) => ["account", "seller-applications", userId, "infinite-history"] as const,
  detail: (userId: string, applicationId: string) =>
    [...sellerApplicationKeys.all(userId), applicationId] as const,
  history: (userId: string, page: number, limit: number) =>
    [...sellerApplicationKeys.all(userId), "history", page, limit] as const,
  validation: (userId: string, applicationId: string, revision?: number) =>
    [...sellerApplicationKeys.detail(userId, applicationId), "validation", revision ?? null] as const,
  create: () => ["account", "seller-application", "create"] as const,
  saveShop: () => ["account", "seller-application", "save-shop"] as const,
  saveLegal: () => ["account", "seller-application", "save-legal"] as const,
  saveDocuments: () => ["account", "seller-application", "save-documents"] as const,
  saveContact: () => ["account", "seller-application", "save-contact"] as const,
  submit: () => ["account", "seller-application", "submit"] as const,
  cancel: () => ["account", "seller-application", "cancel"] as const,
  reopen: () => ["account", "seller-application", "reopen"] as const,
  profileUpdate: () => ["account", "seller-application", "profile-update"] as const,
  sendOtp: () => ["account", "seller-application", "send-otp"] as const,
  verifyOtp: () => ["account", "seller-application", "verify-otp"] as const,
};
