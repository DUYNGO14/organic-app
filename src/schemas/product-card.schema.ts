import { z } from "zod";

export const productPromotionSchema = z.object({
  id: z.string(),
  type: z.enum(["discount", "flash_sale", "voucher", "shipping", "campaign", "new"]),
  label: z.string().min(1),
  startsAt: z.number().optional(),
  endsAt: z.number().optional(),
  conditional: z.boolean().default(false),
  action: z.object({
    type: z.enum(["product", "shop", "campaign", "voucher"]),
    id: z.string(),
  }).optional(),
});

export const productCardSchema = z.object({
  id: z.string(),
  name: z.string(),
  image: z.union([z.string(), z.number()]).nullable(),
  price: z.number().finite().nonnegative(),
  compareAtPrice: z.number().finite().nonnegative().optional(),
  priceFrom: z.boolean(),
  available: z.boolean(),
  shopName: z.string().optional(),
  shippingFrom: z.string().optional(),
  rating: z.number().min(0).max(5).optional(),
  reviewCount: z.number().int().nonnegative().optional(),
  soldCount: z.number().int().nonnegative().optional(),
  certification: z.string().optional(),
  promotions: z.array(productPromotionSchema),
});

export type ProductPromotion = z.infer<typeof productPromotionSchema>;
export type ProductCardModel = z.infer<typeof productCardSchema>;
