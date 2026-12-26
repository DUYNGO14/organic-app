import { useAuthStore } from "@/features/auth/public";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sellerMeApi } from "@/features/seller/shop/api/seller-me.api";
import { sellerContextSchema, type UpdateSellerShop } from "@/features/seller/shop/schemas/seller-me.schema";
import { sellerMeKeys } from "@/features/seller/shop/hooks/seller-me.keys";
import { sellerStatusKeys } from "@/features/seller/shared/query-keys/seller-status.keys";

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
