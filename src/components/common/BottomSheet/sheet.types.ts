import {
type BottomSheetModalProps,
type BottomSheetProps
} from "@gorhom/bottom-sheet";
import {
type PropsWithChildren,
type ReactNode,
type Ref
} from "react";
import {
type StyleProp,
type ViewStyle
} from "react-native";

export type SheetHeaderProps = {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  actionLabel?: string;
  className?: string;
  onBack?: () => void;
  onDismiss: () => void;
};

export type AppSheetProps = PropsWithChildren<{
  ref?: Ref<AppSheetHandle>;
  mode?: "modal" | "inline";
  snapPoints?: BottomSheetProps["snapPoints"];
  enableContentPanningGesture?: boolean;
  keyboardBehavior?: BottomSheetProps["keyboardBehavior"];
  fullWindowOnIOS?: boolean;
  stackBehavior?: BottomSheetModalProps["stackBehavior"];
  backdropLabel?: string;
  backdropStyle?: StyleProp<ViewStyle>;
  backdropOpacity?: number;
  hideHandle?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  header?: Omit<SheetHeaderProps, "onBack" | "onDismiss">;
  onBack?: () => void;
  onDismiss: () => void;
}>;

export type AppSheetHandle = { dismiss: () => void };
