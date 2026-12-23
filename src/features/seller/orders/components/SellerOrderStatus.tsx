import { Text, View } from 'react-native';
import { sellerOrderLabels, type SellerOrderStatus as Status } from '../seller-order.types';

export function SellerOrderStatus({ status }: { status: Status }) {
  const style = status === 'completed' ? 'bg-primary-container text-primary' : status === 'cancelled' || status === 'refunded'
    ? 'bg-surface-container text-muted' : status === 'pending' || status === 'returning' ? 'bg-warning-container text-warning' : 'bg-cold-container text-cold';
  return <View className="self-start"><Text className={`overflow-hidden rounded-full px-2.5 py-1 font-vietnam text-label-sm ${style}`}>{sellerOrderLabels[status]}</Text></View>;
}
