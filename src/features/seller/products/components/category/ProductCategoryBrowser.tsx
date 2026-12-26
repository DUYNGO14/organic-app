import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { SearchX } from 'lucide-react-native';
import { PrimaryBtn, SearchInput } from '@/components/common';
import { useAppColors } from '@/hooks/use-app-colors';
import { useSellerCategories } from '@/features/seller/products/hooks/use-seller-products';
import { canSelectProductCategory, categoryAncestorIds, initialCategoryExpansion, productCategoryTreeRows, type ProductCategoryTreeRow } from '@/features/seller/products/utils/product-categories';
import { ProductCategoryRow } from '@/features/seller/products/components/category/ProductCategoryRow';

export function ProductCategoryBrowser({ onSelect, selectedId }: { onSelect: (id: string) => void; selectedId?: string }) {
  const query = useSellerCategories(), colors = useAppColors();
  const [search, setSearch] = useState('');
  const [opened, setOpened] = useState<Set<string>>();
  const categories = query.data;
  const expanded = useMemo(() => opened ?? initialCategoryExpansion(categories ?? [], selectedId), [opened, categories, selectedId]);
  const rows = useMemo(() => productCategoryTreeRows(categories ?? [], expanded, search), [categories, expanded, search]);
  const selected = categories?.find(category => category.id === selectedId);
  const choose = (row: ProductCategoryTreeRow) => {
    if (!row.childCount) { if (canSelectProductCategory(row.category)) onSelect(row.category.id); return; }
    const next = new Set(expanded);
    if (search.trim()) {
      for (const id of [...categoryAncestorIds(categories ?? [], row.category.id), row.category.id]) next.add(id);
      setSearch('');
    } else if (next.has(row.category.id)) next.delete(row.category.id); else next.add(row.category.id);
    setOpened(next);
  };
  return <View className="flex-1 bg-surface">
    <View className="gap-3 border-b border-border px-4 pb-4 pt-3">
      <Text className="font-vietnam text-body-sm text-muted">Mở nhóm và chọn danh mục phù hợp với sản phẩm.</Text>
      <SearchInput accessibilityLabel="Tìm danh mục" value={search} onChangeText={setSearch} onClear={() => setSearch('')} placeholder="Tìm danh mục, ví dụ: Thịt gà" />
      {selected ? <View className="rounded-md bg-primary-container px-3 py-2">
        <Text className="font-vietnam text-label-sm text-primary">DANH MỤC HIỆN TẠI</Text>
        <Text className="mt-1 font-vietnam text-body-sm text-ink">{selected.path.length ? selected.path.join(' › ') : selected.name}</Text>
      </View> : null}
    </View>
    <View className="min-h-12 flex-row items-center justify-between px-4">
      <Text accessibilityLiveRegion="polite" className="font-vietnam text-label-md text-muted">{search.trim() ? `${rows.length} kết quả` : 'Danh mục sản phẩm'}</Text>
      {!search.trim() && expanded.size > 0 ? <Pressable accessibilityRole="button" onPress={() => setOpened(new Set())} className="min-h-12 justify-center pl-3"><Text className="font-vietnam text-label-md text-primary">Thu gọn</Text></Pressable> : null}
    </View>
    {query.isPending ? <View accessibilityLabel="Đang tải danh mục" className="items-center gap-3 py-10"><ActivityIndicator color={colors.primary} /><Text className="font-vietnam text-body-sm text-muted">Đang tải danh mục…</Text></View>
      : query.isError ? <View className="gap-3 px-4 py-6"><Text accessibilityRole="alert" className="font-vietnam text-body-md text-danger">Không thể tải danh mục. Vui lòng thử lại.</Text><PrimaryBtn title="Thử lại" variant="ghost" onPress={() => void query.refetch()} /></View>
      : <FlashList data={rows} keyExtractor={row => row.category.id} getItemType={row => row.childCount ? 'group' : 'category'}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
        renderItem={({ item }) => <ProductCategoryRow row={item} selected={item.category.id === selectedId} onPress={() => choose(item)} />}
        ListEmptyComponent={<View className="items-center gap-3 px-4 py-10"><SearchX size={32} color={colors.muted} />
          <Text className="text-center font-vietnam text-body-md text-ink">{search.trim() ? 'Không tìm thấy danh mục' : 'Chưa có danh mục'}</Text>
          <Text className="text-center font-vietnam text-body-sm text-muted">{search.trim() ? 'Thử từ khóa ngắn hơn hoặc tìm không dấu.' : 'Vui lòng quay lại sau.'}</Text>
          {search.trim() ? <PrimaryBtn title="Xóa tìm kiếm" variant="ghost" onPress={() => setSearch('')} /> : null}
        </View>} />}
  </View>;
}
