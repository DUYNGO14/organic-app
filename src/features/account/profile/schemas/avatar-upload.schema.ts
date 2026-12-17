import { z } from "zod";

export const Purpose = z.enum([
  "category",
  "product",
  "brand",
  "partner",
  "avatar",
  "banner",
  "certificate",
  "document",
  "general",
]);
export const Visibility = z.enum(["public", "private"]);
export const uploadTokenSchema = z.object({
  tokenType: z.literal("Bearer"),
  accessToken: z.string().trim().min(1),
  expiresIn: z.number().positive(),
  client: z.string().min(1),
  purpose: Purpose.nullable(),
});
export type UploadToken = z.infer<typeof uploadTokenSchema>;

export const uploadedMediaSchema = z.object({
  id: z.string().min(1),
  originalName: z.string().min(1),
  filename: z.string().min(1),
  type: z.literal("image"),
  purpose: Purpose.nullable(),
  mimeType: z.string().min(1),
  extension: z.string().min(1),
  size: z.number().nonnegative(),
  width: z.number().positive().nullable().optional(),
  height: z.number().positive().nullable().optional(),
  path: z.string().startsWith("/"),
  mediaDomain: z.url({ protocol: /^https?$/ }),
  visibility: Visibility,
  status: z.literal("ready"),
});
export type UploadedMedia = z.infer<typeof uploadedMediaSchema>;
