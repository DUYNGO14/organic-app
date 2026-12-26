import { Checkbox } from "@/components/common";
import { CompactCartItem } from "@/features/cart/components/CompactCartItem";
import type { ShopCartGroupData } from "@/features/cart/components/ShopCartGroup";
import { ShopVoucherButton } from "@/features/cart/components/ShopVoucherButton";
import { isAvailable, useCartStore } from "@/features/cart/store/cart.store";
import { marketplaceShops } from "@/fixtures/shops/marketplace-shops.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { router } from "expo-router";
import { ChevronRight, Store } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

export function CartShopCard({ group }: { group: ShopCartGroupData }) {
  const colors = useAppColors();
  const setSelected = useCartStore((state) => state.setSelected);
  const shop = marketplaceShops.find((entry) => entry.id === group.shopId);
  const available = group.lines.filter(isAvailable);
  const selected = available.filter((line) => line.selected).length;
  return <View testID={`cart-shop-${group.shopId}`} className="mb-3 overflow-hidden rounded-md border border-card-border bg-surface">
    <View className="flex-row items-center gap-1 px-2">
      <Checkbox accessibilityLabel={`Chọn shop ${shop?.name ?? group.shopId}`} disabled={!available.length}
        checked={selected > 0 && selected === available.length} indeterminate={selected > 0 && selected < available.length}
        className="w-12 justify-center" onCheckedChange={(checked) => available.forEach((line) => setSelected(line.id, checked))} />
      <Store size={16} color={colors.primary} />
      <Pressable accessibilityRole="button" accessibilityLabel={`Ghé thăm ${shop?.name ?? "gian hàng"}`} className="min-h-12 min-w-0 flex-1 flex-row items-center gap-1"
        onPress={() => router.push({ pathname: "/shop/[shopId]", params: { shopId: group.shopId } })}>
        <Text numberOfLines={1} className="min-w-0 shrink font-vietnam text-label-sm text-ink">{shop?.name ?? "Nhà bán hàng"}</Text><ChevronRight size={13} color={colors.muted} />
      </Pressable>
    </View>
    {group.lines.map((line) => <CompactCartItem key={line.id} line={line} />)}
    <View className="border-t border-card-border bg-secondary-container/40 px-3"><ShopVoucherButton shopId={group.shopId} lines={group.lines.filter((line) => line.selected)} /></View>
  </View>;
}
