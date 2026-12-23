import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { ImageOff } from 'lucide-react-native';
import { useAppColors } from '@/hooks/use-app-colors';

export function ProductThumbnail({ uri, size = 56 }: { uri?: string; size?: number }) {
  const colors = useAppColors(), [failedUri, setFailedUri] = useState<string>();
  return <View className="items-center justify-center overflow-hidden rounded border border-border bg-surface-container" style={{ width: size, height: size }}>
    {uri && failedUri !== uri ? <Image source={{ uri }} contentFit="cover" recyclingKey={uri} style={StyleSheet.absoluteFill} onError={() => setFailedUri(uri)} />
      : <ImageOff size={22} color={colors.muted} />}
  </View>;
}
