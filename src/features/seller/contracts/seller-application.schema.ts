import { z } from "zod";
import {
  sellerAddressSchema,
  sellerApplicationStatusSchema,
  sellerDocumentTypeSchema,
  sellerEnterpriseTypeSchema,
  sellerLegalTypeSchema,
  sellerStepSchema,
} from "@/features/seller/contracts/seller-onboarding.schema";

export const sellerIssueSchema = z.object({
  code: z.string(),
  message: z.string(),
  fieldPath: z.string().optional(),
  documentType: sellerDocumentTypeSchema.optional(),
});
const sellerReviewSchema = z.object({
  reviewerId: z.string().optional(),
  startedAt: z.string().optional(),
  reviewedAt: z.string().optional(),
  reasonCode: z.string().optional(),
  reason: z.string().optional(),
  issues: z.array(sellerIssueSchema).optional(),
  checklist: z.record(z.string(), z.boolean()).optional(),
});
const identitySchema = z.object({
  fullName: z.string().nullish(),
  identityNumber: z.string().nullish(),
  dateOfBirth: z.string().nullish(),
  permanentAddress: sellerAddressSchema.nullish(),
  identityIssuedAt: z.string().nullish(),
  identityExpiresAt: z.string().nullish(),
});

const registeredBusinessSchema = z.object({
  legalName: z.string().nullish(),
  owner: identitySchema.nullish(),
  registeredAddress: sellerAddressSchema.nullish(),
  registeredAt: z.string().nullish(),
  registrationNumber: z.string().nullish(),
  taxCode: z.string().nullish(),
  enterpriseType: sellerEnterpriseTypeSchema.nullish(),
  enterpriseTypeOther: z.string().nullish(),
  representative: z.object({
    fullName: z.string().nullish(),
    position: z.string().nullish(),
  }).nullish(),
});
const legalInfoSchema = z.union([
  z.object({ identity: identitySchema }), registeredBusinessSchema,
]);
const documentSchema = z.object({
  type: sellerDocumentTypeSchema,
  mediaIds: z.array(z.string()),
  uploadedBy: z.string().optional(),
  uploadedAt: z.string().optional(),
});
const contactInfoSchema = z.object({
  source: z.enum(["ACCOUNT", "OTHER"]).optional(),
  contactName: z.string().nullish(),
  email: z.string().nullish(),
  phone: z.string().nullish(),
  address: sellerAddressSchema.nullish(),
  emailVerifiedAt: z.string().nullish(),
  phoneVerifiedAt: z.string().nullish(),
});
const termsAcceptanceSchema = z.object({
  termsVersion: z.string(), privacyPolicyVersion: z.string(),
  acceptedBy: z.string().optional(), acceptedAt: z.string().optional(),
});
const sellerSnapshotSchema = z.object({
  version: z.coerce.number(),
  shopInfo: z.object({ name: z.string() }),
  legalType: sellerLegalTypeSchema,
  legalInfo: legalInfoSchema,
  documents: z.array(documentSchema),
  contactInfo: contactInfoSchema,
  termsAcceptance: termsAcceptanceSchema,
});

export const sellerApplicationSchema = z.object({
  id: z.string(),
  code: z.string().optional(),
  userId: z.string().optional(),
  status: sellerApplicationStatusSchema,
  isOpen: z.boolean().optional(),
  currentStep: sellerStepSchema.nullish(),
  sellerId: z.string().nullish(),
  legalType: sellerLegalTypeSchema.nullish(),
  shopInfo: z.object({ name: z.string().nullish() }).nullish(),
  legalInfo: legalInfoSchema.nullish(),
  documents: z.array(documentSchema).optional(),
  contactInfo: contactInfoSchema.nullish(),
  revision: z.coerce.number(),
  submissionCount: z.coerce.number().optional(),
  isProfileUpdate: z.boolean().optional(),
  review: sellerReviewSchema.nullish(),
  approvedSnapshot: sellerSnapshotSchema.nullish(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  firstSubmittedAt: z.string().nullish(),
  submittedAt: z.string().nullish(),
  approvedAt: z.string().nullish(),
  rejectedAt: z.string().nullish(),
  cancelledAt: z.string().nullish(),
  termsAcceptance: termsAcceptanceSchema.nullish(),
  owner: z.object({
    id: z.string(),
    fullname: z.string().nullish(),
    displayName: z.string().nullish(),
    email: z.string().nullish(),
  }).nullish(),
  timeline: z.array(z.object({
    id: z.string(),
    action: z.string(),
    fromStatus: z.string().optional(),
    toStatus: z.string().optional(),
    revision: z.coerce.number().optional(),
    submissionCount: z.coerce.number().optional(),
    issues: z.array(sellerIssueSchema).optional(),
    reason: z.string().optional(),
    createdAt: z.string().optional(),
  })).optional(),
  otpResendAt: z.object({ EMAIL: z.string().optional(), PHONE: z.string().optional() }).optional(),
  otpChallenges: z.array(z.object({
    challengeId: z.string(),
    channel: z.enum(["EMAIL", "PHONE"]),
    resendAt: z.string(),
    expiresAt: z.string(),
  })).optional(),
});

export type SellerApplication = z.infer<typeof sellerApplicationSchema>;
