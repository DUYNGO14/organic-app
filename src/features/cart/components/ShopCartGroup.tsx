import { Checkbox } from "@/components/common";
import { CartItemCard } from "@/features/cart/components/CartItemCard";
import { ShopVoucherButton } from "@/features/cart/components/ShopVoucherButton";
import { isAvailable, useCartStore, type CartLine } from "@/features/cart/store/cart.store";
import { marketplaceShops } from "@/fixtures/shops/marketplace-shops.data";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

export type ShopCartGroupData = { shopId: string; lines: CartLine[] };

export function groupCartLines(lines: readonly CartLine[]): ShopCartGroupData[] {
  const groups = new Map<string, CartLine[]>();
  lines.forEach((line) => {
    const id = line.product.shopId ?? "dalat";
    groups.set(id, [...(groups.get(id) ?? []), line]);
  });
  return [...groups].map(([shopId, items]) => ({ shopId, lines: items }));
}

export function ShopCartGroup({ group, checkout = false, onQuantityChange }: {
  group: ShopCartGroupData; checkout?: boolean; onQuantityChange?: (id: string, quantity: number) => void;
}) {
  const setSelected = useCartStore((state) => state.setSelected);
  const selectable = group.lines.filter(isAvailable);
  const selected = selectable.filter((line) => line.selected).length;
  const shop = marketplaceShops.find((item) => item.id === group.shopId);
  return (
    <View className="gap-3">
      <View className="flex-row items-center gap-2">
        {!checkout && <Checkbox accessibilityLabel={`Chọn shop ${shop?.name}`} className="w-6" checked={selected > 0 && selected === selectable.length}
          indeterminate={selected > 0 && selected < selectable.length} onCheckedChange={(value) => selectable.forEach((line) => setSelected(line.id, value))} />}
        <Pressable accessibilityRole="button" className="min-h-12 flex-1 justify-center" onPress={() => router.push({ pathname: "/shop/[shopId]", params: { shopId: group.shopId } })}>
          <Text className={`font-vietnam ${checkout ? "text-body-md" : "text-body-emphasis"} text-ink`}>{shop?.name ?? "Nhà bán hàng"} →</Text>
        </Pressable>
      </View>
      {group.lines.map((line) => <CartItemCard key={line.id} line={line} variant={checkout ? "checkout" : "cart"}
        onQuantityChange={onQuantityChange ? (quantity) => onQuantityChange(line.id, quantity) : undefined} />)}
      {!checkout && <ShopVoucherButton shopId={group.shopId} lines={group.lines.filter((line) => line.selected)} />}
    </View>
  );
}
