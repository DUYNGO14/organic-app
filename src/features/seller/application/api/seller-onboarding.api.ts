import { getWithSession } from "@/lib/axios";
import { z } from "zod";
import { sellerOnboardingConfigSchema } from "../../contracts/seller-onboarding.schema";

const configResponseSchema = z.object({
  success: z.literal(true),
  data: sellerOnboardingConfigSchema,
});

export const sellerOnboardingApi = {
  getConfig: async (signal?: AbortSignal) => {
    const { data } = await getWithSession<z.infer<typeof configResponseSchema>>("/seller/onboarding/config", { signal });
    return configResponseSchema.parse(data).data;
  },
};
