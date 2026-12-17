export const sellerOnboardingKeys = {
  config: (userId: string) => ["account", "seller-onboarding-config", userId] as const,
};
