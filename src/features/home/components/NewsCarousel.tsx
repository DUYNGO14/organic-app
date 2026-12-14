import { useAppTranslation } from "@/localization/content";
import type { HomeBanner } from "@/features/home/api/fixtures/home.data";
import { Image } from "expo-image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  Pressable,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";

type NewsCarouselProps = {
  banners: HomeBanner[];
  onBannerPress?: (banner: HomeBanner) => void;
  autoPlayInterval?: number;
};

export function NewsCarousel({
  banners,
  onBannerPress,
  autoPlayInterval = 5_500,
}: NewsCarouselProps) {
  const { t, localize } = useAppTranslation();
  const [width, setWidth] = useState(0);
  const listRef = useRef<FlatList<HomeBanner>>(null);
  const activeIndexRef = useRef(0);
  const isDraggingRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!width || banners.length < 2) return;

    const timer = setInterval(() => {
      if (isDraggingRef.current) return;
      const nextIndex = (activeIndexRef.current + 1) % banners.length;
      activeIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);
      listRef.current?.scrollToOffset({ offset: width * nextIndex, animated: true });
    }, autoPlayInterval);

    return () => clearInterval(timer);
  }, [autoPlayInterval, banners.length, width]);

  const handleMomentumEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const nextIndex = Math.max(
        0,
        Math.min(
          banners.length - 1,
          Math.round(event.nativeEvent.contentOffset.x / width),
        ),
      );
      activeIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);
      isDraggingRef.current = false;
    },
    [banners.length, width],
  );

  const renderBanner = useCallback(
    ({ item }: { item: HomeBanner }) => (
      <View style={{ width }} className="px-4">
        <Pressable
          accessibilityLabel={`${localize(item.title)}. ${localize(item.description)}`}
          accessibilityRole={onBannerPress ? "button" : undefined}
          disabled={!onBannerPress}
          onPress={() => onBannerPress?.(item)}
          className="overflow-hidden rounded-lg bg-surface-container"
          style={{ width: "100%", aspectRatio: 16 / 9 }}
        >
          <Image
            accessibilityLabel={localize(item.title)}
            cachePolicy="disk"
            contentFit="contain"
            source={item.image}
            style={{ position: "absolute", width: "100%", height: "100%" }}
            transition={200}
          />
        </Pressable>
      </View>
    ),
    [localize, onBannerPress, width],
  );

  if (banners.length === 0) return null;

  return (
    <View onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>
      {width > 0 ? (
        <FlatList
          key={width}
          ref={listRef}
          data={banners}
          horizontal
          initialNumToRender={1}
          initialScrollIndex={activeIndex > 0 ? Math.min(activeIndex, banners.length - 1) : undefined}
          keyExtractor={(item) => item.id}
          onMomentumScrollEnd={handleMomentumEnd}
          onScrollBeginDrag={() => {
            isDraggingRef.current = true;
          }}
          pagingEnabled
          renderItem={renderBanner}
          showsHorizontalScrollIndicator={false}
          getItemLayout={(_, index) => ({
            length: width,
            offset: width * index,
            index,
          })}
        />
      ) : null}
      {banners.length > 1 ? (
        <View className="mt-3 flex-row items-center justify-center gap-2">
          {banners.map((banner, index) => (
            <Pressable
              accessibilityLabel={t("home.bannerPosition", { position: index + 1 })}
              accessibilityRole="button"
              key={banner.id}
              onPress={() => {
                activeIndexRef.current = index;
                setActiveIndex(index);
                listRef.current?.scrollToOffset({
                  offset: width * index,
                  animated: true,
                });
              }}
              style={{ width: activeIndex === index ? 24 : 8 }}
              className={`h-2 rounded-full ${activeIndex === index ? "bg-primary" : "bg-border-strong"}`}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}
