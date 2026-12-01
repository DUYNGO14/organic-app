import { z } from "zod";

const schema = z.object({
  EXPO_PUBLIC_API_URL: z.url({ protocol: /^https?$/ })
    .transform((url) => url.replace(/\/+$/, ""))
    .optional(),
  EXPO_PUBLIC_CATALOG_API_ENABLED: z.boolean(),
  EXPO_PUBLIC_APP_ENV: z.enum(["development", "staging", "production"]).optional(),
});

export const env = schema.parse({
  EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL?.trim() || undefined,
  EXPO_PUBLIC_CATALOG_API_ENABLED: process.env.EXPO_PUBLIC_CATALOG_API_ENABLED === "true",
  EXPO_PUBLIC_APP_ENV: process.env.EXPO_PUBLIC_APP_ENV,
});
