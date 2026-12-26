import { isStoreName } from "@/utils/text-validation";
import { z } from "zod";
import { sellerApplicationSchema } from "@/features/seller/contracts/seller-application.schema";
import { sellerLegalTypeSchema } from "@/features/seller/contracts/seller-onboarding.schema";
import { linkSellerMediaSchema, linkedSellerMediaSchema } from "@/features/seller/contracts/seller-registration-media.schema";

export const sellerSchema = z.object({
  id: z.string(), code: z.string(), ownerUserId: z.string(), applicationId: z.string(),
  status: z.enum(["ACTIVE", "SUSPENDED", "CLOSED"]),
  legalType: sellerLegalTypeSchema.optional(),
  legalInfo: sellerApplicationSchema.shape.legalInfo,
  shopInfo: z.object({
    name: z.string(), slug: z.string().optional(), description: z.string().optional(),
    logoId: z.string().nullish(), coverId: z.string().nullish(),
    logoPath: z.string().optional(), coverPath: z.string().optional(),
  }),
  contactInfo: sellerApplicationSchema.shape.contactInfo,
  verifiedAt: z.string().optional(), verifiedBy: z.string().optional(),
  suspendedAt: z.string().optional(), suspendedBy: z.string().optional(),
  suspensionReason: z.string().optional(),
  createdAt: z.string(), updatedAt: z.string(),
});

export const sellerContextSchema = z.object({
  seller: sellerSchema,
  membership: z.object({
    id: z.string(), sellerId: z.string(), userId: z.string(), role: z.literal("OWNER"),
    status: z.enum(["ACTIVE", "INACTIVE"]), joinedAt: z.string().optional(),
    createdAt: z.string().optional(), updatedAt: z.string().optional(),
  }),
  capabilities: z.object({ manageShop: z.boolean() }),
  sellerId: z.string(), actorUserId: z.string(),
});

export const sellerShopMediaAccessSchema = z.object({
  applicationId: z.string(), revision: z.coerce.number(), userId: z.string().optional(), authorized: z.literal(true),
});
export const sellerShopMediaLinkSchema = linkSellerMediaSchema;
export const sellerShopMediaLinkResultSchema = linkedSellerMediaSchema;
export const updateSellerShopSchema = z.object({
  name: z.string().trim().min(3).max(120).refine(isStoreName).optional(),
  description: z.string().max(3000).optional(),
  logoId: z.string().nullable().optional(),
  coverId: z.string().nullable().optional(),
});

export type SellerContext = z.infer<typeof sellerContextSchema>;
export type UpdateSellerShop = z.infer<typeof updateSellerShopSchema>;
