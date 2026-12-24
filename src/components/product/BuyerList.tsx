import { FlashList, type FlashListProps, type FlashListRef } from "@shopify/flash-list";
import { useIsFocused } from "expo-router";
import { useEffect, useRef } from "react";

// Unmeasurable, hidden navigation screens must not run RecyclerView layout.
// Keep the offset outside the recycled list so returning restores its position.
export function BuyerList<T>({ active = true, resetKey, onScroll, onLoad, numColumns = 1, ...props }: FlashListProps<T> & {
  active?: boolean; resetKey?: string;
}) {
  const focused = useIsFocused();
  const list = useRef<FlashListRef<T>>(null);
  const offset = useRef(0);
  useEffect(() => {
    offset.current = 0;
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [resetKey]);
  if (!focused || !active) return null;
  return (
    <FlashList {...props} key={numColumns} ref={list} numColumns={numColumns} scrollEventThrottle={32}
      onScroll={(event) => { offset.current = event.nativeEvent.contentOffset.y; onScroll?.(event); }}
      onLoad={(event) => {
        if (offset.current > 0) list.current?.scrollToOffset({ offset: offset.current, animated: false });
        onLoad?.(event);
      }} />
  );
}
