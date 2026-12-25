import { useAppColors } from "@/hooks/use-app-colors";
import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

const background = require("@/assets/images/startup/launch-background.png");

export function LaunchBackdrop({ onReady }: { onReady?: () => void }) {
  const { isDark } = useAppColors();

  return (
    <View
      className="bg-canvas"
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
    >
      <Image
        accessible={false}
        source={background}
        contentFit="cover"
        onDisplay={onReady}
        onError={onReady}
        style={StyleSheet.absoluteFill}
      />
      <View
        className={isDark ? "bg-canvas/80" : "bg-canvas/55"}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
