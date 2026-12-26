import { IconButton } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { selectCartQuantity, useCartStore } from "@/features/cart/public";
import { useAppColors } from "@/hooks/use-app-colors";
import { router } from "expo-router";
import { MessageCircle, ShoppingCart } from "lucide-react-native";
import { Text, View } from "react-native";

export function ShopDirectoryHeader({ onChat }: { onChat: () => void }) {
  const colors = useAppColors();
  const quantity = useCartStore(selectCartQuantity);
  return <StackHeader title="Danh sách gian hàng" rightAction={<View className="flex-row">
    <View>
      <IconButton label="Mở giỏ hàng" size="lg" hitSlop={0} icon={<ShoppingCart size={19} color={colors.ink} />} onPress={() => router.push("/(tabs)/cart")} />
      {quantity > 0 ? <View pointerEvents="none" className="absolute right-1 top-1 min-w-4 items-center rounded-full bg-primary px-1">
        <Text className="font-vietnam text-card-meta text-on-primary">{quantity > 99 ? "99+" : quantity}</Text>
      </View> : null}
    </View>
    <IconButton label="Liên hệ gian hàng" size="lg" hitSlop={0} icon={<MessageCircle size={19} color={colors.ink} />} onPress={onChat} />
  </View>} />;
}
