import { marketplaceShops } from "@/constants/marketplace-shops";
import { formatPrice } from "@/utils/format-price";
import { Text, View } from "react-native";
import { getCartTotals, type AppliedVouchers, type CartLine } from "../store/cart.store";
import { groupCartLines } from "./ShopCartGroup";
import { useVoucherBuyer } from "@/features/vouchers";
import { ShopVoucherButton } from "./ShopVoucherButton";

export function CheckoutShopTotals({ lines, vouchers }: { lines: CartLine[]; vouchers: AppliedVouchers }) {
  const buyer = useVoucherBuyer();
  const totals = getCartTotals(lines, vouchers, "delivery", buyer);
  return (
    <View className="gap-3 rounded-lg border border-card-border bg-surface p-4">
      <Text className="font-vietnam text-body-emphasis text-ink">Giao hàng theo gian hàng</Text>
      {groupCartLines(lines).map(({ shopId, lines: items }) => {
        const shop = marketplaceShops.find((item) => item.id === shopId);
        const subtotal = items.reduce((sum, item) => sum + item.pack.price * item.quantity, 0);
        return <View key={shopId} className="gap-1"><Text className="font-vietnam text-body-md text-ink">{shop?.name}</Text>
          <Text className="font-vietnam text-body-sm text-muted">Tiền hàng: {formatPrice(subtotal)} · Phí giao mẫu: {formatPrice(shop?.shipping ?? 25000)}</Text>
          <ShopVoucherButton shopId={shopId} lines={lines} />
          <Text className="font-vietnam text-body-sm text-primary">Sau ưu đãi: {formatPrice(totals.groups.find((group) => group.shopId === shopId)?.total ?? subtotal)}</Text>
        </View>;
      })}
      <Text className="font-vietnam text-body-sm text-muted">Tổng sau ưu đãi: {formatPrice(totals.total)}. Mỗi shop tạo một đơn thử riêng.</Text>
    </View>
  );
}
