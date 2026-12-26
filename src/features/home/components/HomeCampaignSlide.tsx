import { requestSignIn } from "@/features/auth/public";
import { useAppColors } from "@/hooks/use-app-colors";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import type { HomeContent } from "@/features/home/schemas/home.schema";

export function HomeCampaignSlide({ banner, width }: { banner: HomeContent["banners"][number]; width: number }) {
  const colors = useAppColors();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={banner.title}
      onPress={() => banner.destination === "vouchers"
        ? requestSignIn(() => router.push("/voucher-collection")) : router.push("/products")}
      style={{ width }} className="overflow-hidden rounded-md active:opacity-90">
      <LinearGradient colors={[colors.primary, colors.secondary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={{ minHeight: 128, paddingHorizontal: 16, paddingVertical: 14, justifyContent: "center" }}>
        {banner.image ? <>
          <Image accessible={false} source={banner.image} contentFit="cover"
            style={{ position: "absolute", top: 0, right: 0, width: "45%", height: "100%", opacity: 0.9 }} />
          <LinearGradient colors={[colors.primary, `${colors.primary}00`]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: "48%" }} />
        </> : null}
        <View className="w-[67%] gap-1">
          <Text numberOfLines={1} className="font-vietnam text-card-badge text-on-primary">{banner.eyebrow}</Text>
          <Text className="font-vietnam text-title-md text-on-primary">{banner.title}</Text>
          <Text numberOfLines={2} className="font-vietnam text-card-label text-on-primary">{banner.subtitle}</Text>
          <View className="mt-1 flex-row items-center gap-1 self-start rounded-full bg-surface px-2.5 py-1">
            <Text className="font-vietnam text-card-label text-primary">{banner.actionLabel}</Text>
            <ChevronRight size={12} color={colors.primary} />
          </View>
        </View>
      </LinearGradient>
    </Pressable>
  );
}
