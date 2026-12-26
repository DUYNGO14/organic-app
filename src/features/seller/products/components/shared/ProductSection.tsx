import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
export function ProductSection({ title, subtitle, path, children }: { title: string; subtitle?: string; path: string; children: ReactNode }) {
  const { registerPosition } = useProductEditor();
  return <View onLayout={e => registerPosition(path, e.nativeEvent.layout.y)} className="mb-4 gap-4">
    <View className="gap-1"><Text maxFontSizeMultiplier={1.2} className="font-vietnam text-headline-sm text-ink">{title}</Text>
      {subtitle ? <Text className="font-vietnam text-body-sm text-muted">{subtitle}</Text> : null}</View>{children}
  </View>;
}
