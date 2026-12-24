import { router } from "expo-router";
import { ArrowRight, Store } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";

export function ProfileSellerRegistrationCard() {
  const colors = useAppColors();
  return (
    <View testID="profile-seller-register" className="my-3 gap-3 rounded-md border border-primary/20 bg-primary-container p-4">
      <View className="flex-row items-start gap-3">
        <View className="h-10 w-10 items-center justify-center rounded bg-surface">
          <Store size={20} color={colors.primary} />
        </View>
        <View className="flex-1 gap-1">
          <Text className="font-vietnam text-label-lg text-primary">Bạn muốn mở gian hàng?</Text>
          <Text className="font-vietnam text-body-sm text-on-primary-container">Đăng sản phẩm và theo dõi đơn bán từ một nơi.</Text>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push("/seller-registration")}
        className="min-h-12 flex-row items-center justify-center gap-2 rounded bg-primary px-3 active:opacity-80"
      >
        <Text className="font-vietnam text-label-md text-on-primary">Đăng ký gian hàng</Text>
        <ArrowRight size={17} color={colors.onPrimary} />
      </Pressable>
    </View>
  );
}
