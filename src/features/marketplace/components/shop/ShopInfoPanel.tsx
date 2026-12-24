import { AppSheet } from "@/components/common/BottomSheet";
import type { MarketplaceShop } from "@/types/marketplace";
import { Text, View } from "react-native";

export function ShopInfoPanel({ shop, support, onClose }: { shop: MarketplaceShop; support: boolean; onClose: () => void }) {
  return <AppSheet onDismiss={onClose} snapPoints={["50%"]} header={{ title: support ? `Liên hệ ${shop.name}` : "Thông tin gian hàng" }}>
    <View className="gap-3 p-4">
      <Text className="font-vietnam text-label-lg text-ink">{shop.name}</Text>
      <Text className="font-vietnam text-body-md text-muted">{shop.description}</Text>
      <Text className="font-vietnam text-body-sm text-ink">{shop.policy}</Text>
      {support ? <Text className="font-vietnam text-body-sm text-muted">Trò chuyện trực tiếp sẽ được kết nối khi gian hàng hỗ trợ nhắn tin. Hiện bạn có thể xem thông tin và chính sách của shop tại đây.</Text> : null}
    </View>
  </AppSheet>;
}
