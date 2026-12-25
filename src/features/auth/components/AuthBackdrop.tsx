import { useAppColors } from "@/hooks/use-app-colors";
import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

export function AuthBackdrop() {
  const colors = useAppColors();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Image accessible={false} source={require("@/assets/images/auth/background.png")}
        contentFit="cover" style={StyleSheet.absoluteFill} />
      <View className={colors.isDark ? "bg-canvas/80" : "bg-canvas/55"} style={StyleSheet.absoluteFill} />
    </View>
  );
}
