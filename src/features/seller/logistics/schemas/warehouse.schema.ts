import { z } from 'zod';

export const warehousePurposeSchema = z.enum(['DISPATCH', 'RETURN', 'CUSTOMER_PICKUP']);
export const workingHourSchema = z.object({ day: z.number().int().min(0).max(6), start: z.string(), end: z.string() });
export const warehouseAddressSchema = z.object({
  provinceCode: z.string(), wardCode: z.string(), addressLine: z.string(),
  provinceName: z.string().nullish(), wardName: z.string().nullish(),
});
export const warehouseSchema = z.object({
  id: z.string().optional(), _id: z.string().optional(), code: z.string().optional(),
  name: z.string(), purposes: z.array(warehousePurposeSchema),
  contact: z.object({ name: z.string(), phone: z.string() }), address: warehouseAddressSchema,
  sellerStatus: z.enum(['ACTIVE', 'INACTIVE']), adminStatus: z.enum(['NORMAL', 'SUSPENDED']),
  isDefaultDispatch: z.boolean().optional(), isDefaultReturn: z.boolean().optional(),
  suspensionReason: z.string().nullish(),
  location: z.object({ type: z.literal('Point'), coordinates: z.tuple([z.number(), z.number()]) }).nullish(),
  fulfillment: z.object({
    preparationMinutes: z.coerce.number(), workingHours: z.array(workingHourSchema),
  }).nullish(),
}).transform((row, ctx) => {
  const id = row.id ?? row._id;
  if (!id) { ctx.addIssue({ code: 'custom', message: 'Missing warehouse ID' }); return z.NEVER; }
  return { ...row, id };
});
export const addressCatalogSchema = z.object({
  units: z.array(z.object({
    code: z.string(), name: z.string(), level: z.enum(['PROVINCE', 'WARD']), parentCode: z.string().nullish(),
  })),
  countries: z.array(z.object({ code: z.string(), name: z.string() })).optional(),
  sourceVersion: z.string(), dataThrough: z.string().nullish(), source: z.string().nullish(), license: z.string().nullish(),
});
export const addressSearchSchema = z.object({
  items: z.array(z.object({ id: z.string(), label: z.string(), address: warehouseAddressSchema })),
  allowGoogleFallback: z.boolean(),
});
export type Warehouse = z.infer<typeof warehouseSchema>;
export type WarehousePurpose = z.infer<typeof warehousePurposeSchema>;
export type AddressCatalog = z.infer<typeof addressCatalogSchema>;
export type WarehouseAddress = z.infer<typeof warehouseAddressSchema>;
export type WorkingHour = z.infer<typeof workingHourSchema>;
