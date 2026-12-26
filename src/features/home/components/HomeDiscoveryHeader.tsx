import { useAppColors } from "@/hooks/use-app-colors";
import { Sparkles } from "lucide-react-native";
import { Text, View } from "react-native";
import type { HomeContent } from "@/features/home/schemas/home.schema";
import { HomeCampaignBanner } from "@/features/home/components/HomeCampaignBanner";
import { HomeCategoryGrid } from "@/features/home/components/HomeCategoryGrid";
import { HomeOffers } from "@/features/home/components/HomeOffers";

export function HomeDiscoveryHeader({ content }: { content?: HomeContent }) {
  const colors = useAppColors();
  return <View>
    {content ? <>
      <HomeCampaignBanner banners={content.banners} />
      <HomeCategoryGrid categories={content.categories} />
      <HomeOffers offers={content.offers} flashSale={content.flashSale} />
    </> : null}
    <View className="-mx-2.5 mb-3 mt-2 border-b border-card-border bg-surface px-4">
      <View className="min-h-9 flex-row items-center gap-1.5 self-start border-b-2 border-primary">
        <Sparkles size={15} color={colors.rating} />
        <Text className="font-vietnam text-body-emphasis text-ink">Gợi ý hôm nay</Text>
      </View>
    </View>
  </View>;
}
