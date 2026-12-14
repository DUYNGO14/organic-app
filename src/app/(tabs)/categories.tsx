import { MiniCampaignPopup, homeMiniCampaigns, type HomeMiniCampaign } from "@/features/home";
import { productCategories } from "@/features/products/api/fixtures/catalog.data";
import ProductsScreen from "@/features/products/screens/ProductsScreen";
import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import { View } from "react-native";

export default function CategoriesRoute() {
  const { query, categoryId, resetId } = useLocalSearchParams<{
    query?: string | string[];
    categoryId?: string | string[];
    resetId?: string;
  }>();
  const isFocused = useIsFocused();
  const initialSearch = (Array.isArray(query) ? query[0] : query)?.trim() ?? "";
  const requestedId = Array.isArray(categoryId) ? categoryId[0] : categoryId;
  const initialCategoryId = productCategories.find(
    ({ id }) => id === requestedId,
  )?.id;

  function openMiniCampaign(campaign: HomeMiniCampaign) {
    if (campaign.target.type === "product") {
      router.push({
        pathname: "/(product)/product/[productId]",
        params: { productId: campaign.target.productId },
      });
      return;
    }
    router.setParams({
      query: undefined,
      categoryId: undefined,
      resetId: String(Date.now()),
    });
  }

  return (
    <View className="flex-1 bg-canvas">
      <ProductsScreen
        key={JSON.stringify([initialSearch, initialCategoryId, resetId])}
        initialSearch={initialSearch}
        initialCategoryId={initialCategoryId}
      />
      <MiniCampaignPopup
        campaigns={homeMiniCampaigns}
        paused={!isFocused}
        onCampaignPress={openMiniCampaign}
      />
    </View>
  );
}
