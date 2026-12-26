import {
type PropsWithChildren
} from "react";
import { FullWindowOverlay } from "react-native-screens";

export function SheetWindow({ children }: PropsWithChildren) {
  return <FullWindowOverlay>{children}</FullWindowOverlay>;
}
