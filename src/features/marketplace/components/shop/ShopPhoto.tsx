import { Image } from "expo-image";
import { ImageOff } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";

export function ShopPhoto({ source, label, contain = false }: { source: string | number; label: string; contain?: boolean }) {
  const colors = useAppColors();
  const [failedSource, setFailedSource] = useState<string | number | null>(null);
  return failedSource === source ? <View accessibilityLabel={`Ảnh ${label} chưa khả dụng`} className="flex-1 items-center justify-center bg-surface-soft">
    <ImageOff size={24} color={colors.muted} />
  </View> : <Image source={source} accessibilityLabel={label} cachePolicy="disk" contentFit={contain ? "contain" : "cover"}
    onError={() => setFailedSource(source)} style={{ width: "100%", height: "100%" }} />;
}
