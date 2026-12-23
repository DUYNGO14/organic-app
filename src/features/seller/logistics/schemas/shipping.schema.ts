import { z } from 'zod';

const nullableNumber = z.coerce.number().nullish();
const policySchema = z.object({
  rate: z.object({ type: z.string(), amount: nullableNumber }),
  estimatedDelivery: z.object({ minMinutes: z.coerce.number(), maxMinutes: z.coerce.number() }),
  limits: z.object({
    minWeightGrams: nullableNumber, maxWeightGrams: nullableNumber,
    maxLengthCm: nullableNumber, maxWidthCm: nullableNumber, maxHeightCm: nullableNumber, maxTotalDimensionsCm: nullableNumber,
  }),
  codSupported: z.boolean(),
});
export const shippingConfigSchema = z.object({
  fulfillmentTypes: z.array(z.string()).optional(),
  services: z.array(z.object({
    id: z.string().optional(), _id: z.string().optional(), code: z.string(), name: z.string(),
    description: z.string().nullish(), status: z.string().optional(),
    configVersion: z.coerce.number().optional(), policy: policySchema.nullish(),
  }).transform((row, ctx) => {
    const id = row.id ?? row._id;
    if (!id) { ctx.addIssue({ code: 'custom', message: 'Missing service ID' }); return z.NEVER; }
    return { ...row, id };
  })),
});
export const shippingTemplateSchema = z.object({
  warehouseId: z.string(), version: z.coerce.number().int().nonnegative(),
  services: z.array(z.object({ serviceId: z.string(), enabled: z.boolean(), available: z.boolean().optional() })),
  pickup: z.object({ enabled: z.boolean(), available: z.boolean().optional() }).nullish(),
});
export const shippingChangeSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('service'), serviceId: z.string().min(1), enabled: z.boolean() }),
  z.object({ kind: z.literal('pickup'), enabled: z.boolean() }),
]);
export const estimateResponseSchema = z.object({
  previewOnly: z.literal(true), warehouseId: z.string().optional(), templateVersion: z.coerce.number().optional(),
  options: z.array(z.object({
    fulfillmentType: z.string(), name: z.string(), fee: z.coerce.number(), currency: z.string(),
    readyAt: z.string(), etaFrom: z.string().nullish(), etaTo: z.string().nullish(),
    packageCount: nullableNumber, feePerPackage: nullableNumber,
  })),
  unavailable: z.array(z.object({ code: z.string(), message: z.string(), serviceId: z.string().nullish() })),
});
export type ShippingConfig = z.infer<typeof shippingConfigSchema>;
export type ShippingService = ShippingConfig['services'][number];
export type ShippingTemplate = z.infer<typeof shippingTemplateSchema>;
export type ShippingChange = z.infer<typeof shippingChangeSchema>;
export type ShippingEstimate = z.infer<typeof estimateResponseSchema>;
