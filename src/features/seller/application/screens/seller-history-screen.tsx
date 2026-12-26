import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { PrimaryBtn } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { useAppColors } from "@/hooks/use-app-colors";
import { FlashList } from "@shopify/flash-list";
import { useMemo } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSellerHistoryFeed } from "@/features/seller/application/hooks/use-seller-history-feed";
import { ApplicationHistoryItem } from "@/features/seller/application/components/ApplicationHistoryItem";
import { SellerQueryState } from "@/features/seller/shared/components/SellerQueryState";

export default function SellerHistoryScreen() {
  useTranslation();
  const query = useSellerHistoryFeed();
  const colors = useAppColors();
  const items = useMemo(
    () => [
      ...new Map(
        query.data?.pages.flatMap((p) => p.items).map((i) => [i.id, i]),
      ).values(),
    ],
    [query.data],
  );
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top", "bottom"]}>
      <StackHeader title={localizeContent("uiText.applicationHistory", "Lịch sử hồ sơ")} />
      {!query.data ? (
        <SellerQueryState
          loading={query.isPending}
          error={query.error}
          retry={() => void query.refetch()}
        />
      ) : (
        <FlashList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 20 }}
          renderItem={({ item }) => <ApplicationHistoryItem item={item} />}
          refreshing={query.isRefetching}
          onRefresh={() => void query.refetch()}
          onEndReachedThreshold={0.3}
          onEndReached={() => {
            if (
              query.hasNextPage &&
              !query.isFetching &&
              !query.isFetchNextPageError
            )
              void query.fetchNextPage();
          }}
          ListEmptyComponent={
            <SellerQueryState empty={localizeContent("uiText.youHaveNoApplicationsYet", "Bạn chưa có hồ sơ nào.")} />
          }
          ListHeaderComponent={
            query.isRefetchError ? (
              <SellerQueryState
                error={query.error}
                retry={() => void query.refetch()}
              />
            ) : null
          }
          ListFooterComponent={
            <View className="py-5">
              {query.isFetchingNextPage ? (
                <ActivityIndicator color={colors.primary} />
              ) : query.isFetchNextPageError ? (
                <>
                  <Text className="mb-3 font-vietnam text-body-md text-danger">{localizeContent("\n                    Không thể tải thêm hồ sơ.\n                  ")}</Text>
                  <PrimaryBtn
                    title={localizeContent("uiText.loadMoreAgain", "Thử tải thêm")}
                    onPress={() => void query.fetchNextPage()}
                  />
                </>
              ) : items.length && !query.hasNextPage ? (
                <Text className="text-center font-vietnam text-body-md text-muted">{localizeContent("\n                  Đã hiển thị tất cả hồ sơ\n                ")}</Text>
              ) : null}
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
