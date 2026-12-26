import { z } from "zod";
import { productShippingResponseSchema, productSkuResponseSchema, responseOptionalText } from '@/features/seller/products/schemas/product-response.schema';
import { sellerProductFieldSchema } from "@/features/seller/products/schemas/product-field.schema";

export const sellerProductStatuses = [
  "DRAFT",
  "PENDING",
  "APPROVED",
  "REJECTED",
] as const;
export const sellerProductSaleStatuses = [
  "INACTIVE",
  "ACTIVE",
  "PAUSED",
  "SUSPENDED",
] as const;

export const sellerProductRowSchema = z
  .object({
    id: z.string(),
    name: z.string().default("Sản phẩm chưa đặt tên"),
    categoryId: responseOptionalText,
    categoryPath: z.array(z.string()).default([]),
    priceMin: z.number().nullable().optional(),
    priceMax: z.number().nullable().optional(),
    availableStock: z.number().default(0),
    moderationStatus: z.enum(sellerProductStatuses),
    saleStatus: z.enum(sellerProductSaleStatuses),
    updatedAt: z.string().optional(),
    coverPath: responseOptionalText,
  })
  .passthrough();

export const sellerProductPageSchema = z.object({
  items: z.array(sellerProductRowSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
});

export const sellerProductConfigSchema = z
  .object({
    maxImages: z.number(),
    maxFileBytes: z.number(),
    maxAxes: z.number(),
    maxSkus: z.number(),
    maxNameLength: z.number(),
    currency: z.literal("VND"),
    videoAvailable: z.boolean().default(false),
    deliveryCustomizationAvailable: z.boolean().default(false),
    codAvailable: z.boolean().default(false),
    moderationStatuses: z.array(z.enum(sellerProductStatuses)),
    saleStatuses: z.array(z.enum(sellerProductSaleStatuses)),
  })
  .passthrough();

export const sellerCategorySchema = z
  .object({
    id: z.string(),
    parentId: z.string().nullable(),
    name: z.string(),
    path: z.array(z.string()),
    isLeaf: z.boolean(),
    canCreateProduct: z.boolean(),
    hasInputFields: z.boolean().optional(),
  })
  .passthrough();

export const sellerProductSchemaSchema = z
  .object({
    categoryId: z.string(),
    categoryName: z.string(),
    categoryPath: z.array(z.string()),
    canCreateProduct: z.boolean(),
    hasInputFields: z.boolean().optional(),
    schemaVersion: z.string(),
    fields: z.array(sellerProductFieldSchema),
  })
  .passthrough();

export const sellerProductRevisionSchema = z
  .object({
    id: responseOptionalText,
    revisionNo: z.number().optional(),
    name: z.string().default(""),
    categoryId: responseOptionalText,
    brand: z
      .object({
        id: responseOptionalText,
        label: z.string(),
        verificationStatus: responseOptionalText,
      })
      .nullish(),
    origin: z
      .object({
        id: responseOptionalText,
        label: z.string(),
        verificationStatus: responseOptionalText,
        isoCode: responseOptionalText,
      })
      .nullish(),
    description: z.string().default(""),
    mediaIds: z.array(z.string()).default([]),
    attributes: z
      .array(z.object({ fieldId: z.string(), value: z.unknown() }))
      .default([]),
    compliance: z
      .array(z.object({ fieldId: z.string(), value: z.unknown() }))
      .default([]),
    variantAxes: z
      .array(
        z.object({
          id: z.string(),
          name: z.string(),
          options: z.array(z.object({ id: z.string(), label: z.string() })),
        }),
      )
      .default([]),
    skus: z.array(productSkuResponseSchema).default([]),
    shipping: productShippingResponseSchema.nullish().transform(value => value ?? productShippingResponseSchema.parse({})),
    schemaVersion: responseOptionalText,
    schemaSnapshot: z
      .object({
        categoryName: z.string().optional(),
        categoryPath: z.array(z.string()).default([]),
      })
      .passthrough()
      .nullish(),
  })
  .passthrough();

export const sellerProductSchema = z
  .object({
    id: z.string(),
    version: z.number(),
    moderationStatus: z.enum(sellerProductStatuses),
    saleStatus: z.enum(sellerProductSaleStatuses),
    workingRevision: sellerProductRevisionSchema,
    publishedRevision: sellerProductRevisionSchema.nullish(),
    media: z
      .array(
        z
          .object({
            id: z.string(),
            path: responseOptionalText,
            visibility: z.enum(["public", "private"]).optional(),
            purpose: responseOptionalText,
          })
          .passthrough(),
      )
      .default([]),
    inventory: z
      .array(
        z
          .object({
            skuId: z.string(),
            onHand: z.number(),
            reserved: z.number(),
            version: z.number(),
            active: z.boolean(),
          })
          .passthrough(),
      )
      .default([]),
    review: z
      .object({
        reason: responseOptionalText,
        fieldErrors: z
          .array(
            z.object({
              fieldPath: z.string(),
              code: z.string(),
              message: z.string(),
            }),
          )
          .optional(),
        issues: z
          .array(
            z.object({
              fieldPath: z.string(),
              code: z.string(),
              message: z.string(),
            }),
          )
          .optional(),
      })
      .nullish(),
    suspensionReason: z.string().nullable().optional(),
  })
  .passthrough();

export type SellerProductRow = z.infer<typeof sellerProductRowSchema>;
export type SellerProduct = z.infer<typeof sellerProductSchema>;
export type SellerProductConfig = z.infer<typeof sellerProductConfigSchema>;
export type SellerCategory = z.infer<typeof sellerCategorySchema>;
export type SellerProductFormSchema = z.infer<typeof sellerProductSchemaSchema>;
export type SellerProductRevision = z.infer<typeof sellerProductRevisionSchema>;
