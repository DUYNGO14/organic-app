export const sellerRegistrationMediaKeys = {
  registrationAccess: () => ["account", "seller-media", "registration-access"] as const,
  linkRegistration: () => ["account", "seller-media", "link-registration"] as const,
  applicationAccess: () => ["account", "seller-media", "application-access"] as const,
  linkApplication: () => ["account", "seller-media", "link-application"] as const,
};
