import { IconButton, PrimaryBtn } from "@/components/common";
import { BuyerList } from "@/components/product/BuyerList";
import { AppliedProductFilters } from "@/features/products/components/product-list/AppliedProductFilters";
import { CatalogProductCard } from "@/features/products/components/product-list/CatalogProductCard";
import { ProductFilterSheet } from "@/features/products/components/product-list/ProductFilterSheet";
import { ProductSortSheet } from "@/features/products/components/product-list/ProductSortSheet";
import { useLocalProductResults } from "@/features/products/hooks/use-local-product-results";
import { emptyProductFilters } from "@/features/products/product-filters";
import { catalogProducts } from "@/fixtures/products/catalog.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { router } from "expo-router";
import { ArrowDownUp, SlidersHorizontal } from "lucide-react-native";
import { useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";

export function BuyerProductList({
  query = "",
  shopId,
  categoryId,
  collection,
  active = true,
}: {
  query?: string;
  shopId?: string;
  categoryId?: string;
  collection?: "flash-sale";
  active?: boolean;
}) {
  const { products, filters, setFilters, sort, setSort } =
    useLocalProductResults(query, shopId, categoryId, collection);
  const [filterOpen, setFilterOpen] = useState(false),
    [sortOpen, setSortOpen] = useState(false);
  const colors = useAppColors();
  const { width } = useWindowDimensions();
  const certifications = [
    ...new Set(
      catalogProducts.flatMap((product) =>
        product.certification ? [product.certification] : [],
      ),
    ),
  ];
  return (
    <View className="flex-1 bg-canvas">
      <BuyerList
        active={active}
        data={products}
        numColumns={width >= 1024 ? 4 : width >= 640 ? 3 : 2}
        resetKey={JSON.stringify([query, collection, filters, sort])}
        keyExtractor={(product) => product.id}
        contentContainerStyle={{ paddingHorizontal: 10, paddingBottom: 32 }}
        renderItem={({ item }) => (
          <CatalogProductCard
            product={item}
            className="mx-1.5 flex-1"
            onPress={(product) =>
              router.push({
                pathname: "/(product)/product/[productId]",
                params: { productId: product.id },
              })
            }
          />
        )}
        ListHeaderComponent={
          <View className="gap-3 px-1.5 pb-4 pt-3">
            <View className="flex-row items-center justify-between gap-2">
              <Text className="flex-1 font-vietnam text-body-sm text-muted">
                {products.length} sản phẩm
              </Text>
              <PrimaryBtn
                title={
                  sort === "harvest"
                    ? "Mới nhất"
                    : sort === "price-asc"
                      ? "Giá thấp"
                      : "Giá cao"
                }
                variant="secondary"
                leadingIcon={<ArrowDownUp size={17} color={colors.primary} />}
                onPress={() => setSortOpen(true)}
              />
              <IconButton
                label="Bộ lọc sản phẩm"
                size="lg"
                variant="outlined"
                icon={<SlidersHorizontal size={20} color={colors.primary} />}
                onPress={() => setFilterOpen(true)}
              />
            </View>
            <AppliedProductFilters
              search=""
              filters={filters}
              onClearSearch={() => { }}
              onUpdateFilters={setFilters}
            />
          </View>
        }
        ListEmptyComponent={
          <View className="items-center gap-3 px-6 py-12">
            <Text className="font-vietnam text-title-md text-ink">
              Không tìm thấy sản phẩm
            </Text>
            <Text className="text-center font-vietnam text-body-sm text-muted">
              Thử từ khóa khác hoặc xóa bộ lọc.
            </Text>
            <PrimaryBtn
              title="Xóa bộ lọc"
              variant="secondary"
              className="self-center"
              onPress={() => setFilters(emptyProductFilters)}
            />
          </View>
        }
      />
      <ProductSortSheet
        visible={sortOpen}
        selected={sort}
        onSelect={setSort}
        onClose={() => setSortOpen(false)}
      />
      {filterOpen && (
        <ProductFilterSheet
          certifications={certifications}
          filters={filters}
          onApply={setFilters}
          onClose={() => setFilterOpen(false)}
        />
      )}
    </View>
  );
}
