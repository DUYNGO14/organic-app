import { useState } from "react";
import { ScrollView, View } from "react-native";
import type { HomeContent } from "@/features/home/schemas/home.schema";
import { HomeCampaignSlide } from "@/features/home/components/HomeCampaignSlide";

export function HomeCampaignBanner({ banners }: { banners: HomeContent["banners"] }) {
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  if (!banners.length) return null;
  return (
    <View className="relative mx-1.5 mt-3" onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <ScrollView horizontal snapToInterval={width + 12} decelerationRate="fast" showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => setIndex(Math.round(event.nativeEvent.contentOffset.x / (width + 12)))}
        contentContainerStyle={{ gap: 12 }}>
        {width > 0 && banners.map((banner) => <HomeCampaignSlide key={banner.id} banner={banner} width={width} />)}
      </ScrollView>
      <View pointerEvents="none" className="absolute bottom-1.5 left-0 right-0 flex-row justify-center gap-1">
        {banners.map((banner, position) => <View key={banner.id}
          className={position === index ? "h-0.5 w-3 rounded-full bg-on-primary" : "h-0.5 w-1 rounded-full bg-on-primary/40"} />)}
      </View>
    </View>
  );
}
