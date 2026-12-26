import { StackHeader } from "@/components/layout";
import { useAppColors } from "@/hooks/use-app-colors";
import { router } from "expo-router";
import {
  Bell,
  BellRing,
  ChevronRight,
  CircleHelp,
  CreditCard,
  MessageCircle,
  PackageCheck,
  Settings2,
  Store,
  Tag,
} from "lucide-react-native";
import { useNotificationSettingsStore, type NotificationSettingKey } from "@/features/notifications/store/notification-settings.store";
import { Linking, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

const preferences: { key: Exclude<NotificationSettingKey, "pushEnabled">; title: string; description: string; Icon: typeof Bell }[] = [
  { key: "orders", title: "Đơn hàng", description: "Xác nhận, vận chuyển, giao hàng và hủy đơn", Icon: PackageCheck },
  { key: "payments", title: "Thanh toán & hoàn tiền", description: "Thanh toán, voucher và biến động hoàn tiền", Icon: CreditCard },
  { key: "chat", title: "Tin nhắn", description: "Tin nhắn từ nhà bán hàng và hỗ trợ ADIGO", Icon: MessageCircle },
  { key: "promotions", title: "Ưu đãi & chiến dịch", description: "Voucher, Flash Sale và chương trình mua sắm", Icon: Tag },
  { key: "shopUpdates", title: "Gian hàng đang theo dõi", description: "Sản phẩm mới và cập nhật từ gian hàng", Icon: Store },
];

export function NotificationSettingsScreen() {
  const colors = useAppColors();
  const settings = useNotificationSettingsStore();

  async function openDeviceSettings() {
    try {
      await Linking.openSettings();
    } catch {
      Toast.show({ type: "info", text1: "Mở cài đặt thiết bị", text2: "Vào Cài đặt > Ứng dụng > ADIGO > Thông báo." });
    }
  }

  return <SafeAreaView testID="notification-settings-screen" className="flex-1 bg-surface-soft" edges={["top", "bottom", "left", "right"]}>
    <StackHeader title="Cài đặt thông báo" rightAction={<Pressable accessibilityRole="button" accessibilityLabel="Trợ giúp cài đặt thông báo" onPress={() => router.push("/support-center")} className="min-h-12 min-w-10 items-center justify-center"><CircleHelp size={19} color={colors.primary} /></Pressable>} />
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 12, paddingBottom: 28, gap: 12 }}>
      <View className="gap-2 rounded-lg border border-primary/15 bg-primary-container/20 p-3">
        <View className="flex-row items-center gap-2">
          <BellRing size={20} color={colors.primary} />
          <Text className="flex-1 font-vietnam text-label-md text-ink">Chọn thông báo bạn muốn nhận</Text>
        </View>
        <Text className="font-vietnam text-body-sm leading-5 text-muted">Tin đơn hàng và hỗ trợ được tách riêng với ưu đãi để bạn dễ kiểm soát.</Text>
      </View>

      <View className="overflow-hidden rounded-lg border border-card-border bg-surface">
        <ToggleRow title="Thông báo đẩy" description="Cho phép ADIGO gửi thông báo lên thiết bị" Icon={Bell} value={settings.pushEnabled}
          onValueChange={(enabled) => settings.setPreference("pushEnabled", enabled)} />
        <Pressable accessibilityRole="button" onPress={openDeviceSettings} className="min-h-11 flex-row items-center gap-2 border-t border-card-border px-3 active:bg-surface-soft">
          <Settings2 size={16} color={colors.primary} />
          <Text className="flex-1 font-vietnam text-body-sm text-primary">Cài đặt thông báo của thiết bị</Text>
          <ChevronRight size={16} color={colors.muted} />
        </Pressable>
      </View>

      <View className="overflow-hidden rounded-lg border border-card-border bg-surface">
        <Text className="px-3 pb-1 pt-3 font-vietnam text-overline text-muted">LOẠI THÔNG BÁO</Text>
        {preferences.map(({ key, title, description, Icon }, index) => <ToggleRow key={key} title={title} description={description} Icon={Icon}
          value={settings[key]} onValueChange={(enabled) => settings.setPreference(key, enabled)} divided={index > 0} disabled={!settings.pushEnabled} />)}
      </View>

      <View className="rounded-lg border border-card-border bg-surface p-3">
        <Text className="font-vietnam text-card-label text-ink">Lưu ý</Text>
        <Text className="mt-1 font-vietnam text-card-meta leading-5 text-muted">Tùy chọn được lưu trên thiết bị. Việc gửi push theo từng loại sẽ có hiệu lực khi dịch vụ thông báo ADIGO được kết nối.</Text>
      </View>
    </ScrollView>
  </SafeAreaView>;
}

function ToggleRow({ title, description, Icon, value, onValueChange, divided = false, disabled = false }: {
  title: string;
  description: string;
  Icon: typeof Bell;
  value: boolean;
  onValueChange: (value: boolean) => void;
  divided?: boolean;
  disabled?: boolean;
}) {
  const colors = useAppColors();
  return <View className={`min-h-16 flex-row items-center gap-2 px-3 py-2 ${divided ? "border-t border-card-border" : ""} ${disabled ? "opacity-50" : ""}`}>
    <Icon size={18} color={colors.primary} />
    <View className="min-w-0 flex-1">
      <Text className="font-vietnam text-body-sm text-ink">{title}</Text>
      <Text className="font-vietnam text-card-meta text-muted">{description}</Text>
    </View>
    <Switch value={value} onValueChange={onValueChange} disabled={disabled} trackColor={{ false: colors.border, true: colors.primary }} thumbColor={colors.surface} />
  </View>;
}
