import { useAuthStore } from "@/features/auth/index";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sellerMeApi } from "../api/seller-me.api";
import { sellerContextSchema, type UpdateSellerShop } from "../schemas/seller-me.schema";
import { sellerMeKeys } from "./seller-me.keys";
import { sellerStatusKeys } from "../../application/hooks/seller-status.keys";

export function useUpdateSellerShop() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.session?.userId);
  return useMutation({
    mutationKey: sellerMeKeys.updateShop(),
    meta: { silent: true },
    mutationFn: (body: UpdateSellerShop) => sellerMeApi.updateShop(body),
    onSuccess: async (seller) => {
      queryClient.setQueryData(sellerMeKeys.detail(userId ?? ""), (previous: unknown) => {
        const parsed = sellerContextSchema.safeParse(previous);
        return parsed.success ? { ...parsed.data, seller } : previous;
      });
      await queryClient.invalidateQueries({ queryKey: sellerStatusKeys.detail(userId ?? "") });
    },
  });
}
