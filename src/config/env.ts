import { z } from "zod";

const optionalHttpUrl = z
  .preprocess(
    (value) => (typeof value === "string" ? value.trim() || undefined : value),
    z.url({ protocol: /^https?$/ }).optional(),
  )
  .transform((url) => url?.replace(/\/+$/, ""));

const optionalPublicClientId = z.preprocess(
  (value) => (typeof value === "string" ? value.trim() || undefined : value),
  z.string().min(1).optional(),
);

const schema = z
  .object({
    EXPO_PUBLIC_API_URL: optionalHttpUrl,
    EXPO_PUBLIC_UPLOAD_URL: optionalHttpUrl,
    EXPO_PUBLIC_URL_GEOAPIFY: optionalHttpUrl,
    EXPO_PUBLIC_API_KEY_GEOAPIFY: optionalPublicClientId,
    EXPO_PUBLIC_CATALOG_API_ENABLED: z.stringbool().default(false),
    EXPO_PUBLIC_APP_ENV: z.preprocess(
      (value) =>
        typeof value === "string" ? value.trim() || undefined : value,
      z.enum(["development", "preview", "staging", "production"]).optional(),
    ),
    EXPO_PUBLIC_MEDIA_CLIENT_ANDROID: optionalPublicClientId,
    EXPO_PUBLIC_MEDIA_CLIENT_IOS: optionalPublicClientId,
    // Kept in the client until the backend supports another media auth flow.
    // EXPO_PUBLIC_ values are readable in the app bundle, including these two.
    EXPO_PUBLIC_MEDIA_CLIENT_SECRET_ANDROID: optionalPublicClientId,
    EXPO_PUBLIC_MEDIA_CLIENT_SECRET_IOS: optionalPublicClientId,
    EXPO_PUBLIC_SELLER_MEDIA_LINK_SECRET: optionalPublicClientId,
  })
  .superRefine((config, context) => {
    if (config.EXPO_PUBLIC_CATALOG_API_ENABLED && !config.EXPO_PUBLIC_API_URL) {
      context.addIssue({
        code: "custom",
        path: ["EXPO_PUBLIC_API_URL"],
        message:
          "EXPO_PUBLIC_API_URL is required when the catalog API is enabled.",
      });
    }
  });

export const env = schema.parse({
  EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
  EXPO_PUBLIC_UPLOAD_URL: process.env.EXPO_PUBLIC_UPLOAD_URL,
  EXPO_PUBLIC_URL_GEOAPIFY: process.env.EXPO_PUBLIC_URL_GEOAPIFY,
  EXPO_PUBLIC_API_KEY_GEOAPIFY: process.env.EXPO_PUBLIC_API_KEY_GEOAPIFY,
  EXPO_PUBLIC_CATALOG_API_ENABLED: process.env.EXPO_PUBLIC_CATALOG_API_ENABLED,
  EXPO_PUBLIC_APP_ENV: process.env.EXPO_PUBLIC_APP_ENV,
  EXPO_PUBLIC_MEDIA_CLIENT_ANDROID:
    process.env.EXPO_PUBLIC_MEDIA_CLIENT_ANDROID,
  EXPO_PUBLIC_MEDIA_CLIENT_IOS: process.env.EXPO_PUBLIC_MEDIA_CLIENT_IOS,
  EXPO_PUBLIC_MEDIA_CLIENT_SECRET_ANDROID:
    process.env.EXPO_PUBLIC_MEDIA_CLIENT_SECRET_ANDROID,
  EXPO_PUBLIC_MEDIA_CLIENT_SECRET_IOS:
    process.env.EXPO_PUBLIC_MEDIA_CLIENT_SECRET_IOS,
  EXPO_PUBLIC_SELLER_MEDIA_LINK_SECRET:
    process.env.EXPO_PUBLIC_SELLER_MEDIA_LINK_SECRET,
});
