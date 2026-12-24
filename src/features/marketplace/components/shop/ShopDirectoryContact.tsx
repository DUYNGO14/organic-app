import { AppSheet } from "@/components/common/BottomSheet";
import { Text, View } from "react-native";

export function ShopDirectoryContact({ onClose }: { onClose: () => void }) {
  return <AppSheet onDismiss={onClose} snapPoints={["40%"]} header={{ title: "Liên hệ gian hàng" }}>
    <View className="gap-3 p-4">
      <Text className="font-vietnam text-label-lg text-ink">Chọn gian hàng bạn cần hỗ trợ</Text>
      <Text className="font-vietnam text-body-md text-muted">Nhấn Ghé thăm để xem thông tin và chính sách của từng shop.</Text>
      <Text className="font-vietnam text-body-sm text-muted">Tính năng nhắn tin trực tiếp đang được kết nối. Hiện chưa có hộp thư trong bản demo.</Text>
    </View>
  </AppSheet>;
}
