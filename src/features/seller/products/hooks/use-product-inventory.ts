import { useMutation, useQueryClient } from '@tanstack/react-query';
import { sellerProductsApi } from '@/features/seller/products/api/seller-products.api';
import Toast from 'react-native-toast-message';

type InventoryUpdate = {
  id: string;
  version: number;
  items: { skuId: string; onHand: number; expectedVersion: number }[];
};

export function useProductInventory() {
  const client = useQueryClient();
  return useMutation({
    mutationKey: ['seller', 'product', 'inventory'],
    retry: false,
    meta: { silent: true },
    mutationFn: ({ id, version, items }: InventoryUpdate) => sellerProductsApi.inventory(id, version, items),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['seller', 'products'] });
      Toast.show({ type: 'success', text1: 'Đã cập nhật tồn kho' });
    },
  });
}
