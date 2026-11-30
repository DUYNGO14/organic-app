import { useCallback, useRef, useState } from "react";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";

const revealOffset = 400;

export function useScrollToTopVisibility() {
  const [visible, setVisible] = useState(false);
  const lastVisible = useRef(false);

  const updateVisibility = useCallback((next: boolean) => {
    if (next === lastVisible.current) return;
    lastVisible.current = next;
    setVisible(next);
  }, []);

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    updateVisibility(event.nativeEvent.contentOffset.y >= revealOffset);
  }, [updateVisibility]);

  const hide = useCallback(() => updateVisibility(false), [updateVisibility]);

  return { visible, onScroll, hide };
}
