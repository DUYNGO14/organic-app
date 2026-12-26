import { Slot } from "expo-router";

// The root stack owns the transparent modal; avoid an opaque nested stack here.
export default function CartOverlaysLayout() {
  return <Slot />;
}
