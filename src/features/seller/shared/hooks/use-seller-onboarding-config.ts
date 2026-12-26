import { useAuthStore } from "@/features/auth/public";
import { useQuery } from "@tanstack/react-query";
import { sellerOnboardingApi } from "@/features/seller/shared/api/seller-onboarding.api";
import { sellerOnboardingKeys } from "@/features/seller/shared/query-keys/seller-onboarding.keys";

export function useSellerOnboardingConfig() {
  const userId = useAuthStore((state) => state.session?.userId);
  return useQuery({
    queryKey: sellerOnboardingKeys.config(userId ?? ""),
    queryFn: ({ signal }) => sellerOnboardingApi.getConfig(signal),
    enabled: Boolean(userId),
  });
}
