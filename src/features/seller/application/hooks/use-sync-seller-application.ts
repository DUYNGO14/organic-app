import { useAuthStore } from "@/features/auth/public";
import { useQueryClient } from "@tanstack/react-query";
import { sellerStatusKeys } from "@/features/seller/shared/query-keys/seller-status.keys";
import type { SellerApplication } from "@/features/seller/contracts/seller-application.schema";
import { sellerApplicationKeys } from "@/features/seller/shared/query-keys/seller-application.keys";

export function useSyncSellerApplication() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.session?.userId);
  return (application: SellerApplication) => {
    queryClient.setQueryData(
      sellerApplicationKeys.detail(userId ?? "", application.id), application,
    );
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: sellerApplicationKeys.all(userId ?? "") }),
      queryClient.invalidateQueries({ queryKey: sellerStatusKeys.detail(userId ?? "") }),
    ]);
  };
}
