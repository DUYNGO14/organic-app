import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Search } from 'lucide-react-native';
import { useAppColors } from '@/hooks/use-app-colors';

const filters = [
  { key: '', label: 'Tất cả' }, { key: 'DRAFT', label: 'Bản nháp' }, { key: 'PENDING', label: 'Chờ duyệt' },
  { key: 'APPROVED', label: 'Đã duyệt' }, { key: 'REJECTED', label: 'Cần sửa' },
];
export function SellerProductListFilters({ search, onSearch, filter, onFilter }: {
  search: string; onSearch: (value: string) => void; filter: string; onFilter: (value: string) => void;
}) {
  const colors = useAppColors();
  return <View className="gap-3 bg-surface py-3">
    <View className="mx-4 flex-row items-center gap-3 rounded-md border border-border bg-surface-container-low px-3">
      <Search size={18} color={colors.muted} /><TextInput accessibilityLabel="Tìm tên hoặc mã SKU" value={search} onChangeText={onSearch} placeholder="Tìm tên hoặc mã SKU" placeholderTextColor={colors.muted} returnKeyType="search" className="min-h-12 min-w-0 flex-1 font-vietnam text-body-md text-ink" />
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }} keyboardShouldPersistTaps="handled">
      {filters.map(item => <Pressable key={item.key} accessibilityRole="button" accessibilityState={{ selected: item.key === filter }} onPress={() => onFilter(item.key)} className={`min-h-11 items-center justify-center rounded-full px-4 ${filter === item.key ? 'bg-primary' : 'bg-surface-container'}`}>
        <Text className={`font-vietnam text-label-md ${filter === item.key ? 'text-on-primary' : 'text-muted'}`}>{item.label}</Text>
      </Pressable>)}
    </ScrollView>
  </View>;
}
