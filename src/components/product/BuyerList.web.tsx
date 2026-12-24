import type { FlashListProps } from "@shopify/flash-list";
import { useIsFocused } from "expo-router";
import { useEffect, useRef } from "react";
import { FlatList, View } from "react-native";

// FlatList keeps browser resizing independent from native RecyclerView measurement.
export function BuyerList<T>({ active = true, resetKey, onScroll, onLoad, numColumns = 1,
  data, renderItem, keyExtractor, contentContainerStyle, ListHeaderComponent, ListFooterComponent,
  ListEmptyComponent, onEndReached, onEndReachedThreshold, extraData,
}: FlashListProps<T> & { active?: boolean; resetKey?: string }) {
  const focused = useIsFocused();
  const list = useRef<FlatList<T>>(null);
  const offset = useRef(0);
  useEffect(() => {
    offset.current = 0;
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [resetKey]);
  if (!focused || !active) return null;
  return (
    <FlatList key={numColumns} ref={list} data={data ?? []} numColumns={numColumns}
      keyExtractor={keyExtractor} extraData={extraData} contentContainerStyle={contentContainerStyle}
      renderItem={renderItem ? ({ item, index }) => (
        <View style={{ width: `${100 / numColumns}%` }}>
          {renderItem({ item, index, target: "Cell", extraData })}
        </View>
      ) : undefined}
      ListHeaderComponent={ListHeaderComponent ?? undefined} ListFooterComponent={ListFooterComponent ?? undefined} ListEmptyComponent={ListEmptyComponent ?? undefined}
      onEndReached={onEndReached ?? undefined} onEndReachedThreshold={onEndReachedThreshold ?? undefined} scrollEventThrottle={32}
      onScroll={(event) => { offset.current = event.nativeEvent.contentOffset.y; onScroll?.(event); }}
      onLayout={() => {
        if (offset.current > 0) list.current?.scrollToOffset({ offset: offset.current, animated: false });
        onLoad?.({ elapsedTimeInMs: 0 });
      }} />
  );
}
