import { IconButton } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { router } from "expo-router";
import { MessageCircle } from "lucide-react-native";
import { Text, View } from "react-native";

export function PurchaseOrdersToolbar() {
  const colors = useAppColors();
  return <View className="min-h-12 flex-row items-center justify-between bg-surface pl-3 pr-1">
    <Text accessibilityRole="header" className="font-vietnam text-label-lg text-primary">Đơn mua</Text>
    <IconButton label="Chọn gian hàng để liên hệ" size="lg" icon={<MessageCircle size={19} color={colors.ink} />} onPress={() => router.push("/shops")} />
  </View>;
}
