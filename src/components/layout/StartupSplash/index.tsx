import { useAppColors } from "@/hooks/use-app-colors";
import { Image } from "expo-image";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
    cancelAnimation,
    FadeOut,
    interpolate,
    ReduceMotion,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { LaunchBackdrop } from "@/components/layout/StartupSplash/LaunchBackdrop";
import { StartupTitle, startupTitle } from "@/components/layout/StartupSplash/StartupTitle";

const exitAnimation = FadeOut.duration(240).reduceMotion(ReduceMotion.System);
const previewHoldMs = 2_000;
const logo = require("@/assets/images/logo-adigo/logo-adigo.png");

export function StartupSplash({
  fontsReady,
  onReady,
  onComplete,
}: {
  fontsReady: boolean;
  onReady: () => void;
  onComplete: () => void;
}) {
  const colors = useAppColors();
  const [backgroundReady, setBackgroundReady] = useState(false);
  const [logoReady, setLogoReady] = useState(false);
  const [logoComplete, setLogoComplete] = useState(false);
  const [titleComplete, setTitleComplete] = useState(false);
  const logoProgress = useSharedValue(0);
  const imagesReady = backgroundReady && logoReady;
  const showTitle = imagesReady && fontsReady;
  const logoStyle = useAnimatedStyle(() => {
    const progress = logoProgress.get();
    return {
      opacity: interpolate(progress, [0, 0.55, 1], [0.2, 1, 1]),
      transform: [
        { scale: interpolate(progress, [0, 0.72, 1], [0.88, 1.04, 1]) },
      ],
    };
  });
  const completeTitle = useCallback(() => setTitleComplete(true), []);

  useEffect(() => {
    if (imagesReady) onReady();
  }, [imagesReady, onReady]);

  useEffect(() => {
    if (!imagesReady) return;
    logoProgress.set(
      withTiming(
        1,
        {
          duration: 640,
          reduceMotion: ReduceMotion.System,
        },
        (finished) => {
          if (finished) scheduleOnRN(setLogoComplete, true);
        },
      ),
    );
    return () => cancelAnimation(logoProgress);
  }, [imagesReady, logoProgress]);

  useEffect(() => {
    if (!logoComplete || !titleComplete) return;
    if (__DEV__) {
      const timeout = setTimeout(onComplete, previewHoldMs);
      return () => clearTimeout(timeout);
    }
    onComplete();
  }, [logoComplete, onComplete, titleComplete]);

  function handleLogoReady() {
    setLogoReady(true);
  }

  return (
    <Animated.View exiting={exitAnimation} style={StyleSheet.absoluteFill}>
      <LaunchBackdrop onReady={() => setBackgroundReady(true)} />
      <View
        className="flex-1 items-center justify-center"
        accessible
        accessibilityLabel={startupTitle}
      >
        <View className="w-full items-center">
          <Animated.View style={logoStyle}>
            <Image
              source={logo}
              contentFit="contain"
              style={{ width: 160, height: 160 }}
              onDisplay={handleLogoReady}
              onError={handleLogoReady}
            />
          </Animated.View>
          {showTitle ? (
            <View className="absolute inset-x-0 top-full px-2">
              <StartupTitle
                colors={[colors.logoStart, colors.logoEnd]}
                onComplete={completeTitle}
              />
            </View>
          ) : null}
        </View>
      </View>
    </Animated.View>
  );
}
