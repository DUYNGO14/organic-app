import { ConfirmModal,Input,PrimaryBtn } from '@/components/common';
import { useSellerStatus } from '@/features/seller/shared/hooks/use-seller-status';
import { useSellerDemoOrders } from '@/features/seller/shared/store/seller-demo.store';
import { type SellerOrder,type SellerOrderAction } from "@/types/seller-order";
import { useState } from 'react';
import { Modal,Pressable,Text,View } from 'react-native';
import Toast from 'react-native-toast-message';

export function SellerOrderActions({ order }: { order: SellerOrder }) {
  const [action, setAction] = useState<SellerOrderAction>(), [reason, setReason] = useState('');
  const [reasonOpen, setReasonOpen] = useState(false);
  const active = useSellerStatus().data?.seller?.status === 'ACTIVE';
  const update = useSellerDemoOrders(state => state.update);
  const primary = order.status === 'pending' ? 'confirm' : order.status === 'preparing' ? 'ready' : undefined;
  const title = primary === 'confirm' ? 'Xác nhận đơn' : 'Sẵn sàng giao';
  const execute = (intent: SellerOrderAction | undefined = action) => {
    if (!active || !intent) return;
    const changed = update(order.id, intent, reason);
    Toast.show({ type: changed ? 'success' : 'info', text1: changed ? 'Đã cập nhật đơn minh họa' : 'Trạng thái đơn đã thay đổi' });
    setReasonOpen(false); setReason('');
  };
  if (!primary) return null;
  return <View className="gap-1 border-t border-border bg-surface px-4 py-3">
    <PrimaryBtn title={title} fullWidth disabled={!active} onPress={() => setAction(primary)} />
    <PrimaryBtn title="Hủy đơn" variant="ghost" disabled={!active} onPress={() => setReasonOpen(true)} />
    <Modal visible={reasonOpen} transparent animationType="fade" onRequestClose={() => setReasonOpen(false)}>
      <View className="flex-1 justify-center bg-photo-scrim/60 px-5">
        <View accessibilityViewIsModal className="gap-4 rounded-xl bg-surface p-5">
          <Text accessibilityRole="header" className="font-vietnam text-title-md text-ink">Lý do hủy đơn</Text>
          <Text className="font-vietnam text-body-sm text-muted">Chỉ áp dụng cho đơn minh họa này.</Text>
          <Input label="Lý do *" value={reason} onChangeText={setReason} maxLength={250} placeholder="Ví dụ: Hết hàng tạm thời" />
          <PrimaryBtn title="Xác nhận hủy đơn minh họa" variant="danger" disabled={!reason.trim() || !active} onPress={() => execute('cancel')} />
          <Pressable accessibilityRole="button" onPress={() => setReasonOpen(false)} className="min-h-12 items-center justify-center"><Text className="font-vietnam text-label-md text-primary">Giữ đơn hàng</Text></Pressable>
        </View>
      </View>
    </Modal>
    <ConfirmModal visible={!!action} title={action === 'cancel' ? 'Hủy đơn minh họa?' : `${title}?`} confirmLabel={action === 'cancel' ? 'Hủy đơn' : 'Xác nhận'}
      message={action === 'cancel' ? reason : 'Thao tác mô phỏng, không tác động đến tồn kho hoặc giao hàng thật.'} variant={action === 'cancel' ? 'danger' : 'default'} onClose={() => setAction(undefined)} onConfirm={() => execute()} />
  </View>;
}
