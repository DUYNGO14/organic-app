import { PrimaryBtn } from "@/components/common";
import { AppSheet,SheetFooter } from "@/components/common/BottomSheet";
import { SheetTextInput } from "@/components/forms/Input/SheetTextInput";
import { type CustomerOrder } from "@/fixtures/orders/orders.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { formatPrice } from "@/utils/pricing/format-price";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { AlertTriangle,CheckCircle2,Circle,Package,Wallet } from "lucide-react-native";
import { useState } from "react";
import { Pressable,Text,View } from "react-native";

const reasons = [
  "Muốn thay đổi địa chỉ giao hàng",
  "Muốn thay đổi sản phẩm / Thêm bớt sản phẩm",
  "Tìm thấy giá rẻ hơn ở nơi khác",
  "Thời gian giao hàng dự kiến không phù hợp",
  "Thay đổi ý định mua hàng / Không còn nhu cầu",
  "Lý do khác",
] as const;

export function CancelOrderSheet({ order, onClose, onConfirm }: {
  order: CustomerOrder;
  onClose: () => void;
  onConfirm: (reason: string, details: string) => void;
}) {
  const colors = useAppColors();
  const [reason, setReason] = useState<string>(reasons[3]);
  const [details, setDetails] = useState("");
  const firstItem = order.items[0];

  return <AppSheet
    header={{ title: "Hủy đơn hàng", subtitle: `Đơn #${order.id}` }}
    snapPoints={["82%"]}
    stackBehavior="push"
    enableContentPanningGesture={false}
    onDismiss={onClose}
  >
    <BottomSheetScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: 20, gap: 12 }}>
      <View className="flex-row items-start gap-2 rounded-lg border border-warm/30 bg-warm-container/50 p-3">
        <AlertTriangle size={18} color={colors.warning} />
        <View className="min-w-0 flex-1 gap-1">
          <Text className="font-vietnam text-label-md text-warm">Lưu ý trước khi hủy đơn</Text>
          <Text className="font-vietnam text-label-sm text-ink">Đơn hàng đang chờ nhà vườn xác nhận. Hủy đơn sẽ kết thúc quá trình chuẩn bị đơn hàng.</Text>
        </View>
      </View>
      <View className="gap-2 rounded-lg border border-card-border bg-surface p-3">
        <Text className="font-vietnam text-label-md text-ink">Đơn hàng #{order.id}</Text>
        <Text className="font-vietnam text-label-sm text-muted">{order.shopName} · {order.items.length} sản phẩm</Text>
        {firstItem ? <Text numberOfLines={2} className="font-vietnam text-body-sm text-ink">{firstItem.product.name} · x{firstItem.quantity}</Text> : null}
        <Text className="font-vietnam text-label-md text-primary">Tổng đơn: {formatPrice(order.total)}</Text>
      </View>
      <View className="gap-1">
        <Text className="font-vietnam text-label-md text-ink">Lý do hủy đơn hàng</Text>
        <Text className="font-vietnam text-label-sm text-muted">Chọn lý do để nhà vườn cải thiện dịch vụ.</Text>
      </View>
      <View className="overflow-hidden rounded-lg border border-card-border bg-surface">
        {reasons.map((item, index) => {
          const selected = item === reason;
          return <Pressable key={item} accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={() => setReason(item)}
            className={`min-h-11 flex-row items-center gap-2 px-3 py-2 ${index ? "border-t border-card-border" : ""} ${selected ? "bg-primary-container/40" : ""}`}>
            {selected ? <CheckCircle2 size={17} color={colors.primary} /> : <Circle size={17} color={colors.muted} />}
            <Text className={`flex-1 font-vietnam text-body-sm ${selected ? "text-primary" : "text-ink"}`}>{item}</Text>
          </Pressable>;
        })}
      </View>
      <View className="gap-1">
        <View className="flex-row items-center justify-between">
          <Text className="font-vietnam text-label-md text-ink">Chi tiết thêm</Text>
          <Text className="font-vietnam text-label-sm text-muted">{details.length}/200</Text>
        </View>
        <SheetTextInput accessibilityLabel="Chi tiết lý do hủy" className="min-h-20 rounded-lg border border-border-strong bg-surface px-3 py-2 font-vietnam text-body-sm text-ink"
          maxLength={200} multiline onChangeText={setDetails} placeholder="Nhập chi tiết nếu cần (không bắt buộc)"
          placeholderTextColor={colors.muted} textAlignVertical="top" value={details} />
      </View>
      <View className="flex-row items-start gap-2 rounded-lg bg-primary-container/30 p-3">
        <View className="pt-0.5">{order.paymentMethod.toLowerCase().includes("mô phỏng")
          ? <Package size={17} color={colors.primary} /> : <Wallet size={17} color={colors.primary} />}</View>
        <Text className="flex-1 font-vietnam text-label-sm text-on-primary-container">
          Đơn hàng thử không thu tiền, vì vậy không phát sinh hoàn tiền khi hủy.
        </Text>
      </View>
    </BottomSheetScrollView>
    <SheetFooter className="flex-row">
      <PrimaryBtn title="Không hủy nữa" variant="secondary" className="flex-1" onPress={onClose} />
      <PrimaryBtn title="Xác nhận hủy" className="flex-1" onPress={() => onConfirm(reason, details)} />
    </SheetFooter>
  </AppSheet>;
}
