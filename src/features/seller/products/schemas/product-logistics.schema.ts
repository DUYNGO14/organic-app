import { z } from 'zod';
const identified = z.object({ id: z.string().optional(), _id: z.string().optional() });
export const productLogisticsConfigSchema = z.object({ services: z.array(identified.extend({
  name: z.string(), code: z.string(), policy: z.object({ rate: z.object({ type: z.string() }), codSupported: z.boolean().optional() }).nullish(),
})) });
export const productTemplatesSchema = z.array(z.object({ warehouseId: z.string(), services: z.array(z.object({ serviceId: z.string(), enabled: z.boolean(), available: z.boolean().optional() })) }));
export const productWarehousesSchema = z.array(identified.extend({ purposes: z.array(z.string()).default([]), sellerStatus: z.string().optional(), adminStatus: z.string().optional() }));
export type ProductLogisticsConfig = z.infer<typeof productLogisticsConfigSchema>;
export type ProductTemplates = z.infer<typeof productTemplatesSchema>;
export type ProductWarehouses = z.infer<typeof productWarehousesSchema>;
