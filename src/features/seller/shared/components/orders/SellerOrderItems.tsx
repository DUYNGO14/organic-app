import { sellerMoney } from '@/features/seller/shared/utils/seller-order-model';
import { farmImageUrls } from "@/fixtures/images/farm-images";
import { type SellerOrderItem } from "@/types/seller-order";
import { Image } from 'expo-image';
import { Text,View } from 'react-native';

const images = {
  chicken: farmImageUrls.freeRangeChickens,
  kale: farmImageUrls.kale,
  strawberry: farmImageUrls.strawberries,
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
