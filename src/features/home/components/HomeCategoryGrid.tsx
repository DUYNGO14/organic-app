import { requestSignIn } from "@/features/auth/public";
import { HomeShortcutItem } from "@/features/home/components/HomeShortcutItem";
import type { HomeContent } from "@/features/home/schemas/home.schema";
import { marketplaceCategories } from "@/fixtures/products/categories.data";
import { router } from "expo-router";
import { LayoutGrid, Store, Ticket, Truck, Zap } from "lucide-react-native";
import { View } from "react-native";

const preferredCategories = ["fashion", "electronics", "home", "food"];

export function HomeCategoryGrid({ categories }: { categories: HomeContent["categories"] }) {
  const selected = [...categories.filter((category) => preferredCategories.includes(category.id)),
  ...categories.filter((category) => !preferredCategories.includes(category.id))].slice(0, 4);
  return (
    <View accessibilityLabel="Lối tắt mua sắm" className="mx-1.5 mt-3 flex-row flex-wrap rounded-md border border-card-border bg-surface px-1 py-1.5">
      <HomeShortcutItem label="Flash Sale" Icon={Zap}
        onPress={() => router.push({ pathname: "/products", params: { collection: "flash-sale" } })} />
      <HomeShortcutItem label="Mã giảm giá" Icon={Ticket}
        onPress={() => requestSignIn(() => router.push("/voucher-collection"))} />
      <HomeShortcutItem label="Hỗ trợ ship" Icon={Truck}
        onPress={() => router.push({ pathname: "/campaign-voucher/[voucherId]", params: { voucherId: "cold-freeship" } })} />
      <HomeShortcutItem label="Gian hàng" Icon={Store} onPress={() => router.push("/shops")} />
      {selected.map((category) => <HomeShortcutItem key={category.id} label={category.label}
        accessibilityLabel={`Danh mục ${category.label}`}
        Icon={marketplaceCategories.find((item) => item.id === category.id)?.Icon ?? LayoutGrid}
        onPress={() => router.push({ pathname: "/products", params: { categoryId: category.id } })} />)}
    </View>
  );
}
