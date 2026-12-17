import { isStoreName } from "@/utils/text-validation";
import { z } from "zod";
import {
  sellerAddressSchema,
  sellerDocumentTypeSchema,
  sellerEnterpriseTypeSchema,
  sellerObjectIdSchema,
} from "./seller-onboarding.schema";

const identitySchema = z.object({
  dateOfBirth: z.iso.date().optional(),
  fullName: z.string().max(150).optional(),
  identityNumber: z.string().optional(),
  permanentAddress: sellerAddressSchema.optional(),
  identityIssuedAt: z.iso.date().optional(),
  identityExpiresAt: z.iso.date().optional(),
});

const registeredBusinessSchema = z.object({
  legalName: z.string().max(300).optional(),
  registrationNumber: z.string().optional(),
  taxCode: z.string().optional(),
  registeredAddress: sellerAddressSchema.optional(),
  registeredAt: z.iso.date().optional(),
});

export const sellerRevisionSchema = z.object({
  expectedRevision: z.number().int().nonnegative(),
});
export const sellerUploadReceiptSchema = z.object({
  mediaId: sellerObjectIdSchema,
  receipt: z.string().min(1),
});
const shopNameSchema = z.string().trim()
  .min(3, "Tên cửa hàng phải có ít nhất 3 ký tự")
  .max(120, "Tên cửa hàng tối đa 120 ký tự")
  .refine(isStoreName, "Tên cửa hàng chỉ được chứa chữ, số và khoảng trắng");

export const createSellerApplicationSchema = z.object({
  shopName: shopNameSchema,
  uploads: z.array(sellerUploadReceiptSchema).optional(),
});

export const saveSellerShopSchema = sellerRevisionSchema.extend({ name: shopNameSchema });
export const saveSellerLegalSchema = z.discriminatedUnion("legalType", [
  sellerRevisionSchema.extend({
    legalType: z.literal("INDIVIDUAL"),
    legalInfo: z.object({ identity: identitySchema }),
  }),
  sellerRevisionSchema.extend({
    legalType: z.literal("HOUSEHOLD"),
    legalInfo: registeredBusinessSchema.extend({ owner: identitySchema.optional() }),
  }),
  sellerRevisionSchema.extend({
    legalType: z.literal("BUSINESS"),
    legalInfo: registeredBusinessSchema.extend({
      owner: identitySchema.optional(),
      enterpriseType: sellerEnterpriseTypeSchema.optional(),
      enterpriseTypeOther: z.string().optional(),
      representative: z.object({ fullName: z.string(), position: z.string() }).optional(),
    }),
  }),
]);

export const saveSellerDocumentsSchema = sellerRevisionSchema.extend({
  documents: z.array(z.object({
    type: sellerDocumentTypeSchema,
    mediaIds: z.array(z.string().min(1)).min(1),
  })).max(6),
}).superRefine(({ documents }, context) => {
  const types = new Set<string>();
  documents.forEach((document, index) => {
    if (types.has(document.type)) context.addIssue({
      code: "custom", path: ["documents", index, "type"], message: "Loại giấy tờ bị trùng",
    });
    types.add(document.type);
    const isRegistration = document.type === "HOUSEHOLD_REGISTRATION" || document.type === "BUSINESS_REGISTRATION";
    if (document.mediaIds.length > (isRegistration ? 3 : 1)) context.addIssue({
      code: "custom", path: ["documents", index, "mediaIds"], message: isRegistration ? "Tối đa 3 tệp" : "Giấy tờ này chỉ nhận 1 tệp",
    });
  });
});

export const saveSellerContactSchema = sellerRevisionSchema.extend({
  source: z.enum(["ACCOUNT", "OTHER"]).optional(),
  contactName: z.string().max(150).optional(),
  email: z.email().optional(),
  phone: z.string().optional(),
  address: sellerAddressSchema.optional(),
  emailVerificationToken: z.string().min(1).optional(),
});

export const sellerHistoryParamsSchema = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1).max(50).optional(),
});

export type CreateSellerApplication = z.infer<typeof createSellerApplicationSchema>;
export type SaveSellerShop = z.infer<typeof saveSellerShopSchema>;
export type SaveSellerLegal = z.infer<typeof saveSellerLegalSchema>;
export type SaveSellerDocuments = z.infer<typeof saveSellerDocumentsSchema>;
export type SaveSellerContact = z.infer<typeof saveSellerContactSchema>;
