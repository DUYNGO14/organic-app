import { ScreenSkeleton, type ScreenLoadingProps } from "@/components/feedback/Skeleton/ScreenSkeleton";
import { BuyerList } from "@/components/product/BuyerList";
import type { ProductCardModel } from "@/schemas/product-card.schema";
import { getErrorMessage } from "@/lib/api-error";
import { Platform, View, useWindowDimensions } from "react-native";
import { useHome } from "@/features/home/hooks/use-home";
import { HomeDiscoveryHeader } from "@/features/home/components/HomeDiscoveryHeader";
import { HomeFeedStatus } from "@/features/home/components/HomeFeedStatus";
import { HomeProductCard } from "@/features/home/components/HomeProductCard";

function renderProduct({ item }: { item: ProductCardModel }) {
  return <HomeProductCard product={item} />;
}

export default function HomeScreen({ isLoading = false }: ScreenLoadingProps = {}) {
  const { content, feed } = useHome();
  const { width } = useWindowDimensions();
  const products = feed.data?.pages.flatMap((page) => page.items) ?? [];
  const loadMore = () => {
    if (feed.hasNextPage && !feed.isFetching && !feed.isFetchNextPageError) void feed.fetchNextPage();
  };
  return (
    <View testID="home-screen" className="flex-1 bg-surface-container-low">
      {isLoading || (feed.isPending && !feed.isError) ? <ScreenSkeleton variant="home" /> : (
        <BuyerList data={products} numColumns={width >= 900 ? 4 : width >= 640 ? 3 : 2}
          keyExtractor={(item) => item.id} renderItem={renderProduct}
          contentContainerStyle={{ paddingHorizontal: 10, paddingBottom: Platform.OS === "android" ? 112 : 80 }}
          onEndReached={loadMore} onEndReachedThreshold={0.4}
          ListHeaderComponent={<View>
            {content.isError ? <HomeFeedStatus message={getErrorMessage(content.error, "Chưa tải được nội dung khám phá.")} onRetry={() => void content.refetch()} /> : null}
            <HomeDiscoveryHeader content={content.data} />
          </View>}
          ListEmptyComponent={<HomeFeedStatus message={feed.isError ? getErrorMessage(feed.error, "Chưa tải được sản phẩm.") : "Sản phẩm mới sẽ sớm có mặt."}
            onRetry={feed.isError ? () => void feed.refetch() : undefined} />}
          ListFooterComponent={feed.isFetchingNextPage
            ? <HomeFeedStatus loading message="Đang tải thêm sản phẩm…" />
            : feed.isFetchNextPageError
              ? <HomeFeedStatus message="Chưa tải được trang tiếp theo." onRetry={() => void feed.fetchNextPage()} />
              : products.length && !feed.hasNextPage
                ? <HomeFeedStatus message="Bạn đã xem hết sản phẩm trong bản demo." /> : null} />
      )}
    </View>
  );
}
