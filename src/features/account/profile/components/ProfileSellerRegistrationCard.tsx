import { router } from "expo-router";
import { ArrowRight, Check, Package, Store, Truck } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";

export function ProfileSellerRegistrationCard() {
  const colors = useAppColors();
  const benefits = [
    { label: "Quản lý sản phẩm", Icon: Package },
    { label: "Theo dõi đơn bán", Icon: Truck },
    { label: "Cập nhật gian hàng", Icon: Store },
  ];
  return (
    <View testID="profile-seller-register" className="my-3 gap-3 rounded-md border border-primary/20 bg-primary-container p-4">
      <View className="flex-row items-start gap-3">
        <View className="h-10 w-10 items-center justify-center rounded bg-surface">
          <Store size={20} color={colors.primary} />
        </View>
        <View className="flex-1 gap-1">
          <Text className="font-vietnam text-label-lg text-primary">Bạn có sản phẩm muốn bán?</Text>
          <Text className="font-vietnam text-body-sm text-on-primary-container">Tạo gian hàng để quản lý sản phẩm và đơn bán trên ADIGO.</Text>
        </View>
      </View>
      <View className="flex-row flex-wrap gap-x-3 gap-y-1">
        {benefits.map(({ label, Icon }) => (
          <View key={label} className="min-h-7 flex-row items-center gap-1">
            <Check size={13} color={colors.primary} />
            <Text className="font-vietnam text-body-sm text-primary">{label}</Text>
          </View>
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push("/seller-registration")}
        className="min-h-12 flex-row items-center justify-center gap-2 rounded bg-primary px-3 active:opacity-80"
      >
        <Text className="font-vietnam text-label-md text-on-primary">Đăng ký mở gian hàng ngay</Text>
        <ArrowRight size={17} color={colors.onPrimary} />
      </Pressable>
    </View>
  );
}
