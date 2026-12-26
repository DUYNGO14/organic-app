import { Pressable, Text, View } from 'react-native';
import { Check, ChevronDown, ChevronRight, Folder, FolderOpen, LockKeyhole } from 'lucide-react-native';
import { useAppColors } from '@/hooks/use-app-colors';
import { canSelectProductCategory, type ProductCategoryTreeRow } from '@/features/seller/products/utils/product-categories';

export function ProductCategoryRow({ row, selected, onPress }: {
  row: ProductCategoryTreeRow; selected: boolean; onPress: () => void;
}) {
  const colors = useAppColors();
  const { category, depth, childCount, expanded, searchResult } = row;
  const branch = childCount > 0, selectable = canSelectProductCategory(category) && !branch;
  const unavailable = !branch && !selectable;
  const Icon = expanded ? FolderOpen : Folder;
  return <View style={{ paddingLeft: Math.min(depth, 3) * 16 }}>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${category.name}${branch ? `, ${childCount} danh mục con` : unavailable ? ', chưa hỗ trợ đăng bán' : ''}`}
      accessibilityState={{ disabled: unavailable, ...(branch ? { expanded } : { selected }) }}
      accessibilityHint={branch ? expanded ? 'Thu gọn danh mục con' : 'Mở danh mục con' : selectable ? 'Chọn danh mục này cho sản phẩm' : undefined}
      disabled={unavailable}
      onPress={onPress}
      className={`min-h-16 flex-row items-center gap-3 border-b border-border px-3 py-3 ${selected && !branch ? 'rounded-md bg-primary-container' : branch && depth === 0 && !searchResult ? 'bg-surface-soft' : 'bg-surface'} active:bg-surface-soft`}
    >
      {branch ? <View className="h-9 w-9 items-center justify-center rounded-md bg-primary-container"><Icon size={19} color={colors.primary} /></View>
        : <View className={`h-5 w-5 items-center justify-center rounded-full border ${selected ? 'border-primary bg-primary' : 'border-border-strong'}`}>
          {selected ? <Check size={13} color={colors.onPrimary} /> : null}
        </View>}
      <View className="min-w-0 flex-1 gap-0.5">
        <Text className={`font-vietnam ${branch ? 'text-label-lg' : 'text-body-md'} ${selected ? 'text-primary' : unavailable ? 'text-muted' : 'text-ink'}`}>{category.name}</Text>
        {searchResult && category.path.length > 1 ? <Text numberOfLines={2} className="font-vietnam text-body-sm text-muted">{category.path.slice(0, -1).join(' › ')}</Text> : null}
        {unavailable ? <Text className="font-vietnam text-body-sm text-muted">{category.isLeaf ? 'Chưa hỗ trợ đăng bán' : 'Chưa có danh mục con'}</Text> : null}
      </View>
      {branch ? <><Text className="font-vietnam text-body-sm text-muted">{childCount}</Text>{expanded && !searchResult ? <ChevronDown size={18} color={colors.muted} /> : <ChevronRight size={18} color={colors.muted} />}</>
        : unavailable ? <LockKeyhole size={15} color={colors.muted} /> : null}
    </Pressable>
  </View>;
}
