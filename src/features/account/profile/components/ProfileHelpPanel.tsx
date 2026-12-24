import { PrimaryBtn } from "@/components/common";
import { AppSheet } from "@/components/common/BottomSheet";
import { router } from "expo-router";
import { Linking, Text, View } from "react-native";
import Toast from "react-native-toast-message";

export function ProfileHelpPanel({ onClose }: { onClose: () => void }) {
  return <AppSheet onDismiss={onClose} header={{ title: "Trợ giúp & Liên hệ hỗ trợ" }} snapPoints={["45%"]}>
    <View className="gap-3 p-4">
      <Text className="font-vietnam text-label-lg text-ink">ADIGO luôn sẵn sàng hỗ trợ</Text>
      <Text className="font-vietnam text-body-sm text-muted">Liên hệ tổng đài 1800 6886 hoặc xem chính sách mua hàng, giao hàng và đổi trả.</Text>
      <PrimaryBtn title="Gọi hỗ trợ 1800 6886" onPress={() => void Linking.openURL("tel:18006886").catch(() => Toast.show({ type: "info", text1: "Vui lòng gọi 1800 6886 từ điện thoại của bạn" }))} />
      <PrimaryBtn title="Xem chính sách" variant="secondary" onPress={() => { onClose(); router.push("/legal"); }} />
    </View>
  </AppSheet>;
}
