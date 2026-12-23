import { Image } from 'expo-image';
import { Text, View } from 'react-native';
import type { SellerOrderItem } from '../seller-order.types';
import { sellerMoney } from '../utils/seller-order-model';

const images = {
  chicken: require('../../../../../assets/images/farm/free-range-chickens.jpg'),
  kale: require('../../../../../assets/images/farm/kale.jpg'),
  strawberry: require('../../../../../assets/images/farm/strawberries.jpg'),
};
export function SellerOrderItems({ items }: { items: SellerOrderItem[] }) {
  return <View className="gap-3">{items.map(item => <View key={item.id} className="flex-row items-center gap-3">
    <Image source={images[item.image]} contentFit="cover" style={{ width: 64, height: 64, borderRadius: 12 }} />
    <View className="min-w-0 flex-1 gap-1"><Text numberOfLines={2} className="font-vietnam text-body-emphasis text-ink">{item.name}</Text>
      <Text numberOfLines={2} className="font-vietnam text-body-sm text-muted">{item.variant} · SL {item.quantity}</Text>
      <Text className="font-vietnam text-label-md text-primary">{sellerMoney(item.unitPrice)}</Text>
    </View>
  </View>)}</View>;
}
