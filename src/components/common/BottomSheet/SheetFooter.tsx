import { cn } from "@/lib/cn";
import {
type PropsWithChildren
} from "react";
import {
View
} from "react-native";
import { NativeViewGestureHandler } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function SheetFooter({
  children,
  className,
  bottomPadding = 12,
  guardGesture = false,
}: PropsWithChildren<{
  className?: string;
  bottomPadding?: number;
  guardGesture?: boolean;
}>) {
  const { bottom } = useSafeAreaInsets();
  const footer = (
    <View className={cn("gap-2 border-t border-border bg-surface px-4 pt-3", className)} style={{ paddingBottom: bottom + bottomPadding }}>
      {children}
    </View>
  );
  return guardGesture ? <NativeViewGestureHandler disallowInterruption>{footer}</NativeViewGestureHandler> : footer;
}
