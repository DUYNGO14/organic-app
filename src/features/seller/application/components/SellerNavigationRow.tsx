import { View } from "react-native";
import { FileText, type LucideIcon } from "lucide-react-native";
import { AccountSettingRow } from "../../../account/shared/AccountSettingRow";

export function SellerNavigationRow({ title, subtitle, onPress, icon = FileText }: {
  title: string; subtitle?: string; onPress: () => void; icon?: LucideIcon;
}) {
  return <View className="my-2 overflow-hidden rounded-xl border border-card-border bg-surface px-2">
    <AccountSettingRow title={title} subtitle={subtitle ?? "Xem thông tin hồ sơ"} icon={icon} onPress={onPress} />
  </View>;
}
