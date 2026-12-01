import { z } from "zod";

export const dummyJsonUrl = "https://dummyjson.com";

const schema = z.object({
  EXPO_PUBLIC_API_URL: z.url().default(dummyJsonUrl),
  EXPO_PUBLIC_APP_ENV: z.enum(["development", "staging", "production"]).optional(),
});

export const env = schema.parse({
  EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL?.trim() || undefined,
  EXPO_PUBLIC_APP_ENV: process.env.EXPO_PUBLIC_APP_ENV,
});
