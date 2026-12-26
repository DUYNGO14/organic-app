import { PrimaryBtn } from "@/components/common";
import { ScreenSkeleton, type ScreenLoadingProps } from "@/components/feedback/Skeleton/ScreenSkeleton";
import { StackHeader } from "@/components/layout";
import { BuyerList } from "@/components/product/BuyerList";
import { BellOff } from "lucide-react-native";
import { useAppColors } from "@/hooks/use-app-colors";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NotificationFeedCard } from "@/features/notifications/components/NotificationFeedCard";
import { NotificationFilterStrip } from "@/features/notifications/components/NotificationFilterStrip";
import { useNotificationFeed } from "@/features/notifications/hooks/use-notification-feed";

export default function NotificationsScreen({ isLoading = false }: ScreenLoadingProps = {}) {
  const state = useNotificationFeed();
  const colors = useAppColors();
  return <SafeAreaView testID="notifications-screen" className="flex-1 bg-surface-soft" edges={["top", "bottom", "left", "right"]}>
    <StackHeader title="Thông báo" rightAction={<Pressable testID="notifications-read-all" accessibilityRole="button"
      accessibilityLabel={state.unread ? `Đánh dấu đã đọc tất cả, ${state.unread} thông báo chưa đọc` : "Tất cả thông báo đã đọc"}
      disabled={!state.unread} accessibilityState={{ disabled: !state.unread }} onPress={state.markAllRead} className="min-h-12 justify-center px-2">
      <Text className={state.unread ? "font-vietnam text-card-label text-primary" : "font-vietnam text-card-label text-muted"}>Đã đọc tất cả</Text>
    </Pressable>} />
    {isLoading ? <ScreenSkeleton variant="notifications" /> : <>
      <NotificationFilterStrip selected={state.filter} onSelect={state.setFilter} />
      <BuyerList data={state.items} keyExtractor={(item) => item.id} extraData={state.readIds} resetKey={state.filter}
        contentContainerStyle={{ padding: 12, paddingBottom: 24 }}
        renderItem={({ item }) => <NotificationFeedCard item={item} unread={!state.readIds.includes(item.id)} onPress={() => state.open(item)} />}
        ListEmptyComponent={<View className="items-center gap-3 px-4 py-12">
          <BellOff size={32} color={colors.primary} />
          <Text className="text-center font-vietnam text-label-lg text-ink">{state.filter === "unread" ? "Bạn đã đọc hết thông báo" : "Chưa có thông báo trong mục này"}</Text>
          <PrimaryBtn title="Xem tất cả thông báo" variant="ghost" onPress={() => state.setFilter("all")} />
        </View>} />
    </>}
  </SafeAreaView>;
}
