import { useAuthStore } from "@/features/auth";
import { useQueryClient } from "@tanstack/react-query";
import { sellerStatusKeys } from "../../seller-status/hooks/seller-status.keys";
import type { SellerApplication } from "../schemas/seller-application.schema";
import { sellerApplicationKeys } from "./seller-application.keys";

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
