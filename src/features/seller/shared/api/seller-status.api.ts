import { getWithSession } from "@/lib/axios";
import { z } from "zod";
import { sellerOnboardingStatusSchema } from "@/features/seller/contracts/seller-status.schema";

const responseSchema = z.object({
  success: z.literal(true),
  data: sellerOnboardingStatusSchema,
});

export const sellerStatusApi = {
  get: async (signal?: AbortSignal) => {
    const { data } = await getWithSession<z.infer<typeof responseSchema>>(
      "/seller/onboarding/status",
      { signal },
    );
    return responseSchema.parse(data).data;
  },
};
