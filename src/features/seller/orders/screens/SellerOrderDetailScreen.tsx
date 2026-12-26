import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SellerDemoScreen } from '@/features/seller/shared/components/SellerDemoScreen';
import { SellerOrderDetailContent } from '@/features/seller/orders/components/SellerOrderDetailContent';
import { SellerOrderActions } from '@/features/seller/orders/components/SellerOrderActions';
import { useSellerDemoOrders } from '@/features/seller/shared/store/seller-demo.store';

export default function SellerOrderDetailScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const order = useSellerDemoOrders(state => state.orders.find(item => item.id === orderId));
  return <SellerDemoScreen title="Chi tiết đơn hàng">
    {order ? <><ScrollView keyboardShouldPersistTaps="handled"><SellerOrderDetailContent order={order} /></ScrollView><SellerOrderActions order={order} /></>
      : <View className="items-center gap-2 px-4 py-12"><Text className="font-vietnam text-title-md text-ink">Không tìm thấy đơn hàng</Text><Text className="text-center font-vietnam text-body-sm text-muted">Dữ liệu minh họa có thể đã được đặt lại. Hãy quay về danh sách.</Text></View>}
  </SellerDemoScreen>;
}
