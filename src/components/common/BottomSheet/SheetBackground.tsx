import {
type BottomSheetBackgroundProps
} from "@gorhom/bottom-sheet";
import {
View
} from "react-native";

export function SheetBackground({ style }: BottomSheetBackgroundProps) {
  return (
    <View
      pointerEvents="none"
      className="rounded-t-lg border border-card-border bg-surface"
      style={style}
    />
  );
}
