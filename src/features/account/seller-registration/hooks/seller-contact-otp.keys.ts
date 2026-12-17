export const sellerContactOtpKeys = {
  send: () => ["account", "seller-contact-otp", "send"] as const,
  verify: () => ["account", "seller-contact-otp", "verify"] as const,
};
