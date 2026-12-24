import { Pressable, Text, View } from "react-native";

export function CartToolbar({ count, editing, onEdit }: { count: number; editing: boolean; onEdit: () => void }) {
  return <View className="min-h-12 flex-row items-center justify-between border-b border-card-border bg-surface pl-3 pr-2">
    <Text accessibilityRole="header" className="font-vietnam text-label-lg text-primary">{count ? `Giỏ hàng (${count})` : "Giỏ hàng"}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={editing ? "Hoàn tất sửa giỏ hàng" : "Sửa giỏ hàng"} accessibilityState={{ disabled: !count }} disabled={!count} onPress={onEdit} className="min-h-12 min-w-12 items-center justify-center px-2">
      <Text className={count ? "font-vietnam text-label-sm text-primary" : "font-vietnam text-label-sm text-muted"}>{editing ? "Xong" : "Sửa"}</Text>
    </Pressable>
  </View>;
}
