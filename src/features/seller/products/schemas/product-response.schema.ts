import { z } from 'zod';
import { productPackageSchema, productShippingSchema, productSkuSchema } from '@/features/seller/products/schemas/product-draft.schema';

// Persisted optional fields may be null; form values represent absence as
// undefined. Never coerce missing prices to zero or change required fields.
export const responseOptionalText = z.string().nullish().transform(value => value ?? undefined);
const optionalNumber = z.union([z.number(), z.string().trim().min(1).pipe(z.coerce.number())]).nullish().transform(value => value ?? undefined);
const packageResponse = productPackageSchema.extend({
  weight: optionalNumber, lengthCm: optionalNumber, widthCm: optionalNumber, heightCm: optionalNumber,
  weightUnit: productPackageSchema.shape.weightUnit.nullish().transform(value => value ?? undefined),
  weightGrams: optionalNumber,
}).passthrough();

export const productSkuResponseSchema = productSkuSchema.extend({
  optionIds: z.array(z.string()).nullish().transform(value => value ?? []),
  active: z.boolean().nullish().transform(value => value ?? true),
  price: optionalNumber, discountPercent: optionalNumber, initialStock: optionalNumber,
  sellerSku: responseOptionalText, imageId: responseOptionalText,
  shippingOverride: packageResponse.nullish().transform(value => value ?? undefined),
}).passthrough();

export const productShippingResponseSchema = packageResponse.extend({
  logisticsMode: productShippingSchema.shape.logisticsMode.nullish().transform(value => value ?? undefined),
  serviceIds: z.array(z.string()).nullish().transform(value => value ?? undefined),
  codEnabled: z.boolean().nullish().transform(value => value ?? undefined),
});
