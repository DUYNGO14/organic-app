import { useAppColors } from "@/hooks/use-app-colors";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";

export function AuthBackdrop() {
  const colors = useAppColors();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={colors.authBackgroundColors}
        locations={[0, 0.12, 0.35, 0.62, 0.85, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
