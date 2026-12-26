import { useAppHeader } from "@/hooks/use-app-header";
import { useAppColors } from "@/hooks/use-app-colors";
import { Bell, ChevronRight, MapPin, ShoppingCart } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { HeaderAction } from "@/components/layout/AppHeader/HeaderAction";
import { HeaderLogo } from "@/components/layout/AppHeader/HeaderLogo";
import { HeaderSearch, type HeaderSearchInput } from "@/components/layout/AppHeader/HeaderSearch";

export type AppHeaderProps = {
  showAddress?: boolean;
  search?: HeaderSearchInput;
  onSearch?: () => void;
  onScan?: () => void;
};

export function AppHeader({ showAddress = true, search, onSearch, onScan }: AppHeaderProps = {}) {
  const colors = useAppColors();
  const header = useAppHeader();
  return (
    <View testID="app-header" className="border-b border-card-border bg-surface">
      <View className="flex-row items-center gap-1 px-2 py-1">
        <HeaderLogo onPress={header.openHome} />
        <HeaderSearch input={search} onSearch={onSearch ?? header.openSearch} onScan={onScan ?? header.openScanner} />
        <View className="flex-row items-center">
          <HeaderAction icon={Bell} label={header.unread ? `Thông báo, ${header.unread} chưa đọc` : "Thông báo"}
            count={header.unread} onPress={header.openNotifications} />
          {/* <HeaderAction icon={ShoppingCart} label={header.quantity ? `Giỏ hàng, ${header.quantity} sản phẩm` : "Giỏ hàng"}
            count={header.quantity} onPress={header.openCart} /> */}
        </View>
      </View>
      {showAddress ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Chọn địa chỉ nhận hàng"
          accessibilityHint={header.addressLabel} onPress={header.openAddress}
          className="min-h-12 flex-row items-center gap-1 border-t border-card-border px-4 active:bg-surface-container-low">
          <MapPin size={13} color={colors.primary} />
          <Text numberOfLines={1} className="shrink font-vietnam text-label-sm text-muted">{header.addressLabel}</Text>
          <ChevronRight size={12} color={colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}
