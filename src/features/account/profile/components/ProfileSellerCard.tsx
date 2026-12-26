import { router, type Href } from "expo-router";
import { BarChart3, ChevronRight, ClipboardList, Package, Sprout, Store } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";
import { isActiveSeller, type SellerOnboardingStatus } from "@/features/seller/public";
import { ProfileSellerEntry } from "@/features/account/profile/components/ProfileSellerEntry";

const links: { label: string; href: Href; Icon: typeof Store }[] = [
  { label: "Đơn bán", href: "/seller-orders", Icon: ClipboardList },
  { label: "Sản phẩm", href: "/seller-products", Icon: Package },
  { label: "Doanh thu", href: "/seller-analytics", Icon: BarChart3 },
  { label: "Gian hàng", href: "/seller-shop", Icon: Store },
];

export function ProfileSellerCard({ status, loading, error, retry, onSupport }: {
  status?: SellerOnboardingStatus;
  loading: boolean;
  error: unknown;
  retry: () => void;
  onSupport: () => void;
}) {
  const colors = useAppColors();
  if (!isActiveSeller(status)) return (
    <View testID="profile-seller-entry" className="gap-1">
      <Text className="font-vietnam text-card-label text-muted">BÁN HÀNG CÙNG ADIGO</Text>
      <ProfileSellerEntry status={status} loading={loading} error={error} retry={retry} onSupport={onSupport} />
    </View>
  );
  return (
    <View testID="profile-seller-active" className="gap-2">
      <Text className="font-vietnam text-card-label text-muted">TAB QUẢN LÝ GIAN HÀNG</Text>
      <View className="gap-3 rounded-md bg-primary p-3">
        <View className="flex-row items-start gap-2">
          <Sprout size={18} color={colors.onPrimary} />
          <View className="min-w-0 flex-1 gap-1">
            <Text className="font-vietnam text-label-sm text-on-primary">GIAN HÀNG CỦA TÔI</Text>
            <Text numberOfLines={1} className="font-vietnam text-body-sm text-on-primary">{status?.seller?.shopInfo?.name || "Gian hàng của bạn"} · Đang hoạt động</Text>
          </View>
          <View className="rounded-full bg-on-primary/15 px-2 py-1">
            <Text className="font-vietnam text-label-sm text-on-primary">Quản lý bán hàng</Text>
          </View>
        </View>
        <View className="flex-row gap-1">
          {links.map(({ label, href, Icon }) => (
            <Pressable key={label} accessibilityRole="button" accessibilityLabel={`Quản lý ${label.toLocaleLowerCase("vi-VN")}`} onPress={() => router.push(href)}
              className="min-h-14 min-w-0 flex-1 items-center justify-center gap-1 rounded bg-on-primary/10 px-1 py-2 active:bg-on-primary/20">
              <Icon size={17} color={colors.onPrimary} />
              <Text numberOfLines={1} className="text-center font-vietnam text-card-meta text-on-primary">{label}</Text>
            </Pressable>
          ))}
        </View>
        <View className="flex-row gap-2">
          <Pressable accessibilityRole="button" onPress={() => router.push("/seller-product-category")} className="min-h-12 flex-1 items-center justify-center rounded-full bg-surface px-2">
            <Text numberOfLines={1} className="text-center font-vietnam text-card-label text-primary">Đăng sản phẩm mới</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push("/seller-center")} className="min-h-12 flex-1 flex-row items-center justify-center gap-1 rounded-full border border-on-primary/60 px-2">
            <Text numberOfLines={1} className="text-center font-vietnam text-card-label text-on-primary">Vào trang quản trị</Text>
            <ChevronRight size={14} color={colors.onPrimary} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
