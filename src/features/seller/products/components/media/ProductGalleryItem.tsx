import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ProductImagePreview } from '@/features/seller/products/components/media/ProductImagePreview';
import { ProductGalleryActions } from '@/features/seller/products/components/media/ProductGalleryActions';
export function ProductGalleryItem({ uri, index, count, disabled, onRemove, onMove }: { uri?: string; index: number; count: number; disabled: boolean; onRemove: () => void; onMove: (offset: number) => void }) {
  const [open, setOpen] = useState(false);
  return <><Pressable accessibilityRole="button" accessibilityLabel={`Tùy chọn ảnh ${index + 1}`} disabled={disabled} onPress={() => { if (count > 1) setOpen(true); }} className="relative">
    <ProductImagePreview uri={uri} disabled={disabled} onRemove={onRemove} />
    {index === 0 ? <View pointerEvents="none" className="absolute bottom-1 left-1 rounded bg-photo-scrim/70 px-1"><Text className="font-vietnam text-label-sm text-on-photo">Ảnh bìa</Text></View> : null}
  </Pressable>{open ? <ProductGalleryActions index={index} count={count} onMove={onMove} onClose={() => setOpen(false)} /> : null}</>;
}
