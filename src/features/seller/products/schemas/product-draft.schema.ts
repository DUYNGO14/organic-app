import { z } from 'zod';

export const productPackageSchema = z.object({
  weight: z.number().optional(), weightUnit: z.enum(['g', 'kg']).optional(),
  lengthCm: z.number().optional(), widthCm: z.number().optional(), heightCm: z.number().optional(),
});
export const productShippingSchema = productPackageSchema.extend({
  logisticsMode: z.enum(['DEFAULT', 'CUSTOM']).optional(), serviceIds: z.array(z.string()).optional(), codEnabled: z.boolean().optional(),
});
export const productAxisSchema = z.object({ id: z.string(), name: z.string(), options: z.array(z.object({ id: z.string(), label: z.string() })) });
export const productSkuSchema = z.object({
  id: z.string(), optionIds: z.array(z.string()), price: z.number().optional(), discountPercent: z.number().optional(),
  initialStock: z.number().optional(), sellerSku: z.string().optional(), active: z.boolean(), imageId: z.string().optional(), shippingOverride: productPackageSchema.optional(),
});
export const productLookupSchema = z.object({ id: z.string().optional(), label: z.string() });
export const productValueSchema = z.object({ fieldId: z.string(), value: z.unknown() });
export const productDraftSchema = z.object({
  name: z.string(), description: z.string(), categoryId: z.string().optional(), schemaVersion: z.string().optional(),
  brand: productLookupSchema.nullish(), origin: productLookupSchema.nullish(), mediaIds: z.array(z.string()),
  attributes: z.array(productValueSchema), compliance: z.array(productValueSchema), variantAxes: z.array(productAxisSchema),
  skus: z.array(productSkuSchema), shipping: productShippingSchema,
});
export const productDraftInputSchema = productDraftSchema.partial().extend({ expectedVersion: z.number().optional(), idempotencyKey: z.string().optional() });
export const productIssueSchema = z.object({ fieldPath: z.string(), code: z.string(), message: z.string() });
export type ProductDraft = z.infer<typeof productDraftSchema>;
export type ProductDraftInput = z.infer<typeof productDraftInputSchema>;
export type ProductSku = z.infer<typeof productSkuSchema>;
export type ProductAxis = z.infer<typeof productAxisSchema>;
export type ProductShipping = z.infer<typeof productShippingSchema>;
export type ProductIssue = z.infer<typeof productIssueSchema>;
