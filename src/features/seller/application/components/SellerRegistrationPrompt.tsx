import { router } from "expo-router";
import { ArrowRight, ClipboardList, PackagePlus, Sprout } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";

const benefits = [
  { icon: PackagePlus, label: "Quản lý sản phẩm của bạn" },
  { icon: ClipboardList, label: "Theo dõi và xử lý đơn bán" },
];

export function SellerRegistrationPrompt() {
  const colors = useAppColors();
  return (
    <View className="gap-4 rounded-lg border border-primary/20 bg-primary-container p-4">
      <View className="flex-row items-start gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-md bg-surface">
          <Sprout size={22} color={colors.primary} />
        </View>
        <View className="flex-1 gap-1">
          <Text className="font-vietnam text-title-md text-primary">Bạn muốn mở gian hàng?</Text>
          <Text className="font-vietnam text-body-md text-on-primary-container">
            Tạo gian hàng, đăng sản phẩm và quản lý hoạt động bán hàng trên ADIGO.
          </Text>
        </View>
      </View>
      <View className="flex-row flex-wrap gap-x-4 gap-y-2">
        {benefits.map(({ icon: Icon, label }) => (
          <View key={label} className="min-h-8 flex-row items-center gap-2">
            <Icon size={16} color={colors.primary} />
            <Text className="font-vietnam text-body-sm text-ink">{label}</Text>
          </View>
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push("/seller-registration")}
        className="min-h-12 flex-row items-center justify-center gap-2 rounded-md bg-primary px-4 active:opacity-80"
      >
        <Text className="font-vietnam text-label-md text-on-primary">Đăng ký gian hàng</Text>
        <ArrowRight size={17} color={colors.onPrimary} />
      </Pressable>
    </View>
  );
}
