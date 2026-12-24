import { Label, router } from "expo-router";
import { BarChart3, ClipboardList, Package, PlusCircle, ShelvingUnit, ShieldCheck, Store } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";

const actions = [
  { label: "Quản lý sản phẩm", subtitle: "Danh sách và trạng thái", href: "/seller-products", icon: Package },
  { label: "Đăng sản phẩm mới", subtitle: "Thêm sản phẩm", href: "/seller-product-category", icon: PlusCircle },
  { label: "Quản lý đơn hàng", subtitle: "Theo dõi và xử lý", href: "/seller-orders", icon: ClipboardList },
  // { label: "Thông tin shop", subtitle: "Tên, logo và mô tả", href: "/seller-shop", icon: Store },
  {label:"Quản lý hồ sơ",subtitle:"Hồ sơ đăng kí",href:"/seller-application-history",icon:ShieldCheck},
  { label: "Quản lý kho hàng", subtitle: "Kho và vận chuyển", href: "/seller-warehouse", icon: ShelvingUnit },
  { label: "Báo cáo doanh thu", subtitle: "Số liệu minh họa", href: "/seller-analytics", icon: BarChart3 },
] as const;

export function SellerWorkspaceQuickActions() {
  const colors = useAppColors();
  return (
    <View className="mb-5 gap-3">
      <Text className="font-vietnam text-title-md text-ink">Công cụ quản lý</Text>
      <View className="flex-row flex-wrap gap-2">
        {actions.map(({ label, subtitle, href, icon: Icon }) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            onPress={() => router.push(href)}
            style={{ flexBasis: "47%", flexGrow: 1 }}
            className="min-h-20 flex-row items-center gap-2 rounded-md border border-card-border bg-surface p-2.5 active:bg-surface-soft"
          >
            <View className="h-10 w-10 items-center justify-center">
              <Icon size={18} color={colors.primary} />
            </View>
            <View className="min-w-0 flex-1 gap-1">
              <Text numberOfLines={1} className="font-vietnam text-body-sm text-ink">{label}</Text>
              <Text numberOfLines={1} className="font-vietnam text-body-sm text-muted">{subtitle}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
