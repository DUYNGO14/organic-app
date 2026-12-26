import { router } from "expo-router";
import { BarChart3, ClipboardCheck, PackageCheck, RotateCcw, Truck } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";
import { useSellerDemoOrders } from "@/features/seller/shared/store/seller-demo.store";
import { sellerMoney } from "@/features/seller/shared/utils/seller-order-model";
import { sellerPeriod } from "@/features/seller/shared/utils/analytics/seller-period";
import { sellerRevenue } from "@/features/seller/shared/utils/analytics/seller-revenue";
import { useSellerClock } from "@/features/seller/shared/hooks/use-seller-clock";

export function SellerOverview() {
  const colors = useAppColors();
  const orders = useSellerDemoOrders(state => state.orders);
  const today = sellerPeriod("day", useSellerClock());
  const revenue = sellerRevenue(orders, today);
  const created = orders.filter(order => Date.parse(order.createdAt) >= today.from && Date.parse(order.createdAt) < today.to).length;
  const completedToday = orders.filter(order => order.completedAt && Date.parse(order.completedAt) >= today.from && Date.parse(order.completedAt) < today.to).length;
  const aftercare = orders.filter(order => ["cancelled", "returning", "refunded"].includes(order.status)).length;
  const waiting = orders.filter(order => ["preparing", "ready"].includes(order.status)).length;
  const metrics = [
    { label: "Doanh thu hôm nay", value: sellerMoney(revenue.revenue), note: `${revenue.count} đơn hoàn tất`, icon: BarChart3 },
    { label: "Đơn tạo hôm nay", value: String(created), note: "Đơn trong ngày", icon: ClipboardCheck },
    { label: "Đơn hoàn tất", value: String(completedToday), note: "Hoàn tất hôm nay", icon: PackageCheck },
    { label: "Đơn cần chăm sóc", value: String(aftercare), note: "Hủy, trả hàng, hoàn tiền", icon: RotateCcw },
  ];
  const tasks = [
    { label: "Chờ xác nhận", count: orders.filter(order => order.status === "pending").length, filter: "pending", icon: ClipboardCheck },
    { label: "Chờ giao hàng", count: waiting, filter: "waiting", icon: PackageCheck },
    { label: "Đang giao", count: orders.filter(order => order.status === "shipping").length, filter: "shipping", icon: Truck },
    { label: "Sau bán", count: aftercare, filter: "aftercare", icon: RotateCcw },
  ];

  return (
    <View className="mb-5 gap-4">
      <View className="flex-row items-center justify-between gap-2">
        <Text className="flex-1 font-vietnam text-title-md text-ink">Hiệu quả kinh doanh</Text>
        <Pressable accessibilityRole="button" onPress={() => router.push("/seller-analytics")} className="min-h-12 flex-row items-center gap-1 px-1">
          <Text className="font-vietnam text-label-md text-primary">Xem chi tiết</Text>
          <BarChart3 size={16} color={colors.primary} />
        </Pressable>
      </View>
      <View className="flex-row flex-wrap gap-2">
        {metrics.map(({ label, value, note, icon: Icon }) => (
          <View key={label} style={{ flexBasis: "47%", flexGrow: 1 }} className="min-h-24 gap-1 rounded-md border border-card-border bg-surface p-3">
            <View className="flex-row items-center gap-1.5">
              <Icon size={15} color={colors.primary} />
              <Text numberOfLines={1} className="flex-1 font-vietnam text-body-sm text-muted">{label}</Text>
            </View>
            <Text numberOfLines={1} className="font-vietnam text-title-md text-ink">{value}</Text>
            <Text numberOfLines={1} className="font-vietnam text-body-sm text-muted">{note}</Text>
          </View>
        ))}
      </View>
      <View className="gap-2">
        <View className="flex-row items-center justify-between">
          <Text className="font-vietnam text-title-md text-ink">Công việc cần làm</Text>
          <Text className="rounded-full bg-primary-container px-2 py-1 font-vietnam text-label-sm text-primary">Minh họa</Text>
        </View>
        <View className="flex-row gap-1">
          {tasks.map(({ label, count, filter, icon: Icon }) => (
            <Pressable key={filter} accessibilityRole="button" accessibilityLabel={`${count} đơn ${label}`} onPress={() => router.push({ pathname: "/seller-orders", params: { filter } })}
              className="min-h-20 flex-1 items-center justify-center gap-1 rounded-md bg-surface px-0.5 py-2 active:bg-surface-soft">
              <View className="relative h-10 w-10 items-center justify-center rounded-md bg-primary-container">
                <Icon size={19} color={colors.primary} />
                {count > 0 ? <View className="absolute -right-1 -top-1 min-h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1"><Text className="font-vietnam text-label-sm text-on-primary">{count}</Text></View> : null}
              </View>
              <Text numberOfLines={1} className="text-center font-vietnam text-body-sm text-muted">{label}</Text>
            </Pressable>
          ))}
        </View>
        <Text className="font-vietnam text-body-sm text-muted">Đơn bán và doanh thu đang dùng dữ liệu minh họa trong phiên.</Text>
      </View>
    </View>
  );
}
