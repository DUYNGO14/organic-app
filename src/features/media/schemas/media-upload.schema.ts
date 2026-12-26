import { z } from "zod";

export const mediaPurposeSchema = z.enum(["seller_verification", "category", "product", "brand", "partner", "avatar", "banner", "certificate", "document", "general", "cover", "gallery"]);
export const mediaUploadTokenSchema = z.object({ tokenType: z.literal("Bearer"), accessToken: z.string().min(1), expiresIn: z.number().positive(), client: z.string().min(1), purpose: mediaPurposeSchema.nullable() });
export const uploadedMediaSchema = z.object({
  id: z.string().min(1), originalName: z.string().min(1), filename: z.string().min(1), type: z.enum(["image", "document"]), purpose: mediaPurposeSchema,
  mimeType: z.string().min(1), extension: z.string().min(1), size: z.number().nonnegative(), width: z.number().positive().optional(), height: z.number().positive().optional(),
  path: z.string().optional(), mediaDomain: z.url({ protocol: /^https?$/ }).optional(), visibility: z.enum(["public", "private"]), status: z.literal("ready"), createdAt: z.string().optional(),
});
export type UploadedMedia = z.infer<typeof uploadedMediaSchema>;
