import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { Trash2 } from "lucide-react-native";
import { useAppColors } from "@/hooks/use-app-colors";

export function ProductImagePreview({ uri, uploading, disabled, onRemove }: {
  uri?: string;
  uploading?: boolean;
  disabled: boolean;
  onRemove?: () => void;
}) {
  const colors = useAppColors();
  const [failed, setFailed] = useState(false);
  return (
    <View className="relative h-24 w-24 overflow-hidden rounded-md bg-surface-container">
      {uri && !failed ? (
        <Image source={{ uri }} contentFit="cover" style={StyleSheet.absoluteFill} onError={() => setFailed(true)} />
      ) : (
        <Text className="p-2 text-center font-vietnam text-body-sm text-muted">Không thể xem ảnh</Text>
      )}
      {uploading ? (
        <View accessibilityLabel="Đang tải ảnh lên" className="absolute inset-0 items-center justify-center bg-photo-scrim/40">
          <ActivityIndicator color={colors.onPhoto} />
        </View>
      ) : (
        <Pressable accessibilityRole="button" accessibilityLabel="Xóa ảnh sản phẩm" disabled={disabled} onPress={onRemove} className="absolute right-0 top-0 h-10 w-10 items-center justify-center rounded-full bg-photo-scrim/70">
          <Trash2 color={colors.onPhoto} size={16} />
        </Pressable>
      )}
    </View>
  );
}
