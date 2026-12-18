import { useAuthStore } from "@/features/auth/index";
import { useQuery } from "@tanstack/react-query";
import { sellerOnboardingApi } from "../api/seller-onboarding.api";
import { sellerOnboardingKeys } from "./seller-onboarding.keys";

export function useSellerOnboardingConfig() {
  const userId = useAuthStore((state) => state.session?.userId);
  return useQuery({
    queryKey: sellerOnboardingKeys.config(userId ?? ""),
    queryFn: ({ signal }) => sellerOnboardingApi.getConfig(signal),
    enabled: Boolean(userId),
  });
}
