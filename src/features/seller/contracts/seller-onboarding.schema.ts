import { z } from "zod";

export const sellerObjectIdSchema = z.string().regex(/^[a-f\d]{24}$/i);
export const sellerLegalTypeSchema = z.enum(["INDIVIDUAL", "HOUSEHOLD", "BUSINESS"]);
export const sellerApplicationStatusSchema = z.enum([
  "DRAFT", "SUBMITTED", "UNDER_REVIEW", "CHANGES_REQUIRED",
  "APPROVED", "REJECTED", "CANCELLED",
]);
export const sellerStepSchema = z.enum([
  "SHOP_INFORMATION", "LEGAL_INFORMATION", "CONTACT_INFORMATION", "REVIEW",
]);
export const sellerEnterpriseTypeSchema = z.enum([
  "LLC_SINGLE_MEMBER",
  "LLC_MULTI_MEMBER",
  "JOINT_STOCK",
  "PARTNERSHIP",
  "PRIVATE_ENTERPRISE",
  "OTHER",
]);
export const sellerDocumentTypeSchema = z.enum([
  "IDENTITY_FRONT",
  "IDENTITY_BACK",
  "HOUSEHOLD_REGISTRATION",
  "BUSINESS_REGISTRATION",
  "AUTHORIZATION_DOCUMENT",
  "OTHER",
]);
export const sellerDocumentMimeTypeSchema = z.enum([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

export const sellerAddressSchema = z.object({
  countryCode: z.string().optional(),
  provinceCode: z.string().optional(),
  provinceName: z.string().optional(),
  wardCode: z.string().optional(),
  wardName: z.string().optional(),
  addressLine: z.string().optional(),
  fullAddress: z.string().optional(),
});

export const sellerOnboardingConfigSchema = z.object({
  legalTypes: z.array(sellerLegalTypeSchema),
  enterpriseTypes: z.array(sellerEnterpriseTypeSchema),
  requiredDocuments: z.record(sellerLegalTypeSchema, z.array(sellerDocumentTypeSchema)),
  allowedDocuments: z.record(sellerLegalTypeSchema, z.array(sellerDocumentTypeSchema)),
  maxFileBytes: z.number().positive(),
  mimeTypes: z.array(z.string()),
  termsVersion: z.string(),
  privacyPolicyVersion: z.string(),
  termsUrl: z.string().nullable(),
  privacyUrl: z.string().nullable(),
  allowReapply: z.boolean(),
  phoneOtpAvailable: z.boolean(),
});

export type SellerLegalType = z.infer<typeof sellerLegalTypeSchema>;
export type SellerApplicationStatus = z.infer<typeof sellerApplicationStatusSchema>;
export type SellerStep = z.infer<typeof sellerStepSchema>;
export type SellerDocumentType = z.infer<typeof sellerDocumentTypeSchema>;
export type SellerOnboardingConfig = z.infer<typeof sellerOnboardingConfigSchema>;
