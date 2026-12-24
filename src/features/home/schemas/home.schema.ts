import { z } from "zod";
import { productCardSchema } from "@/schemas/product-card.schema";

export const homeContentSchema = z.object({
  categories: z.array(z.object({ id: z.string(), label: z.string() })),
  banners: z.array(z.object({
    id: z.string(), eyebrow: z.string(), title: z.string(), subtitle: z.string(),
    destination: z.enum(["products", "vouchers"]),
    image: productCardSchema.shape.image.optional(),
    actionLabel: z.string().default("Khám phá ngay"),
  })),
  offers: z.array(productCardSchema),
  flashSale: z.object({ startsAt: z.number(), endsAt: z.number() }).optional(),
});

export const homeFeedSchema = z.object({
  items: z.array(productCardSchema), page: z.number().int().positive(),
  nextPage: z.number().int().positive().nullable(), total: z.number().int().nonnegative(),
});

export type HomeContent = z.infer<typeof homeContentSchema>;
export type HomeFeedPage = z.infer<typeof homeFeedSchema>;
