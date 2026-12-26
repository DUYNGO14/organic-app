import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { ImageOff } from 'lucide-react-native';
import { useAppColors } from '@/hooks/use-app-colors';
import { ProductThumbnail } from '@/features/seller/products/components/media/ProductThumbnail';

export function ProductGallery({ images, selectedId, onSelect }: {
  images: { id: string; uri?: string }[]; selectedId?: string; onSelect: (id: string) => void;
}) {
  const colors = useAppColors(), [failedUri, setFailedUri] = useState<string>();
  const index = Math.max(0, images.findIndex(image => image.id === selectedId)), current = images[index];
  return <View className="overflow-hidden bg-surface-container-low pb-8">
    <View className="aspect-square items-center justify-center bg-surface-container-low">
      {current?.uri && failedUri !== current.uri ? <Image source={{ uri: current.uri }} contentFit="contain" accessibilityLabel={`Ảnh sản phẩm ${index + 1}`} style={{ width: '100%', height: '100%' }} onError={() => setFailedUri(current.uri)} />
        : <View className="items-center gap-2"><ImageOff size={36} color={colors.muted} /><Text className="font-vietnam text-body-sm text-muted">{images.length ? 'Không thể hiển thị ảnh' : 'Chưa thêm ảnh sản phẩm'}</Text></View>}
      {images.length ? <View className="absolute bottom-3 right-4 rounded-full bg-photo-scrim/70 px-3 py-1"><Text className="font-vietnam text-body-sm text-on-photo">{index + 1}/{images.length}</Text></View> : null}
    </View>
    {images.length > 1 ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ padding: 10, gap: 8 }}>
      {images.map((image, i) => <Pressable key={image.id} accessibilityRole="button" accessibilityLabel={`Xem ảnh ${i + 1}`} accessibilityState={{ selected: index === i }} onPress={() => onSelect(image.id)} className={`rounded-md border-2 p-0.5 ${index === i ? 'border-primary' : 'border-transparent'}`}>
        <ProductThumbnail uri={image.uri} />
      </Pressable>)}
    </ScrollView> : null}
  </View>;
}
