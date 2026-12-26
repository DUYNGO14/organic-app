import { groupCartLines } from "@/features/cart/components/ShopCartGroup";
import { ShopVoucherButton } from "@/features/cart/components/ShopVoucherButton";
import { getCartTotals, type AppliedVouchers, type CartLine } from "@/features/cart/store/cart.store";
import { useVoucherBuyer } from "@/features/vouchers/public";
import { marketplaceShops } from "@/fixtures/shops/marketplace-shops.data";
import { formatPrice } from "@/utils/pricing/format-price";
import { Text, View } from "react-native";

export function CheckoutShopTotals({ lines, vouchers }: { lines: CartLine[]; vouchers: AppliedVouchers }) {
  const buyer = useVoucherBuyer();
  const totals = getCartTotals(lines, vouchers, "delivery", buyer);
  return (
    <View className="gap-2 rounded-lg border border-card-border bg-surface p-3">
      <Text className="font-vietnam text-body-md text-ink">Giao hàng theo gian hàng</Text>
      {groupCartLines(lines).map(({ shopId, lines: items }) => {
        const shop = marketplaceShops.find((item) => item.id === shopId);
        const subtotal = items.reduce((sum, item) => sum + item.pack.price * item.quantity, 0);
        return <View key={shopId} className="gap-1"><Text className="font-vietnam text-label-md text-ink">{shop?.name}</Text>
          <Text className="font-vietnam text-label-sm text-muted">Tiền hàng: {formatPrice(subtotal)} · Phí giao mẫu: {formatPrice(shop?.shipping ?? 25000)}</Text>
          <ShopVoucherButton shopId={shopId} lines={lines} />
          <Text className="font-vietnam text-label-sm text-primary">Sau ưu đãi: {formatPrice(totals.groups.find((group) => group.shopId === shopId)?.total ?? subtotal)}</Text>
        </View>;
      })}
      <Text className="font-vietnam text-label-sm text-muted">Tổng sau ưu đãi: {formatPrice(totals.total)}. Mỗi shop tạo một đơn thử riêng.</Text>
    </View>
  );
}
