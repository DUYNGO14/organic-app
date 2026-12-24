import { Image } from "expo-image";
import { ImageOff } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";

export function ProductPhoto({ image, label, contain = false }: { image: string | number; label: string; contain?: boolean }) {
  const [failedSource, setFailedSource] = useState<string | number | null>(null);
  const colors = useAppColors();
  return failedSource === image ? <View accessibilityLabel={`Chưa có ảnh ${label}`} className="flex-1 items-center justify-center bg-surface-soft">
    <ImageOff size={22} color={colors.muted} />
  </View> : <Image source={image} accessibilityLabel={label} contentFit={contain ? "contain" : "cover"}
    cachePolicy="disk" onError={() => setFailedSource(image)} style={{ width: "100%", height: "100%" }} />;
}
