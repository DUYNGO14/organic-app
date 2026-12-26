import { BlurTargetView } from "expo-blur";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef, type ComponentRef, type PropsWithChildren } from "react";
import { View } from "react-native";
import { useAndroidTabBlur } from "@/components/layout/BottomBar/AndroidTabBlurContext";

export function AndroidTabBlurTarget({ children }: PropsWithChildren) {
  const targetRef = useRef<ComponentRef<typeof View> | null>(null);
  const blur = useAndroidTabBlur();
  const setTarget = blur?.setTarget;

  useFocusEffect(
    useCallback(() => {
      setTarget?.(targetRef);
      return () => setTarget?.(null);
    }, [setTarget]),
  );

  return (
    <BlurTargetView ref={targetRef} style={{ flex: 1 }}>
      {children}
    </BlurTargetView>
  );
}
