import { useState } from 'react';
import { Text, View } from 'react-native';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { AppSheet } from '@/components/common/BottomSheet';
import { SheetTextInput } from '@/components/forms/Input/SheetTextInput';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Input } from '@/components/forms/Input';
import { PrimaryBtn } from '@/components/common/Button';
import type { SelectBaseProps, SelectOption } from '@/components/forms/select-input.types';
import { SelectOptionRow } from '@/components/forms/SelectOptionRow';
const normalize = (s: string) => s.normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('vi');
export function SelectOptionsSheet({ options, selected, multiple, onApply, onClose, label, searchable, onSearchChange, onCreateOption, loading, emptyMessage, clearable }: SelectBaseProps & {
  selected: string[]; multiple: boolean; onApply: (values: string[]) => void; onClose: () => void;
}) {
  const [draft, setDraft] = useState(selected), [query, setQuery] = useState(''), [created, setCreated] = useState<SelectOption[]>([]);
  const [creationError, setCreationError] = useState(''), insets = useSafeAreaInsets();
  const all = [...options, ...created.filter(c => !options.some(o => o.value === c.value))];
  const visible = all.filter(o => normalize(o.label).includes(normalize(query)) || draft.includes(o.value));
  const choose = (option: SelectOption) => {
    if (!multiple) { onApply([option.value]); return; }
    setDraft(current => current.includes(option.value) ? current.filter(v => v !== option.value) : [...current, option.value]);
  };
  const create = () => {
    const label = query.trim(), duplicate = all.find(o => normalize(o.label) === normalize(label));
    if (!label) return;
    if (duplicate) { choose(duplicate); return; }
    try { const option = onCreateOption!(label); setCreated(current => [...current, option]); choose(option); setQuery(''); onSearchChange?.(''); }
    catch (e) { setCreationError(e instanceof Error ? e.message : 'Không thể thêm giá trị.'); }
  };
  return <AppSheet onDismiss={onClose} snapPoints={['60%']} fullWindowOnIOS header={{ title: label || 'Chọn giá trị' }}>
    <View className="flex-1 px-4 pt-3" style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
      {searchable || onCreateOption || onSearchChange ? <Input inputComponent={SheetTextInput} accessibilityLabel="Tìm hoặc nhập giá trị" placeholder="Tìm hoặc nhập giá trị khác" value={query} onChangeText={text => { setQuery(text); setCreationError(''); onSearchChange?.(text); }} /> : null}
      {loading ? <Text className="py-2 font-vietnam text-body-sm text-muted">Đang tải lựa chọn…</Text> : null}
      <BottomSheetFlatList data={visible} keyExtractor={item => item.value} keyboardShouldPersistTaps="handled" style={{ flex: 1 }}
        renderItem={({ item }) => <SelectOptionRow option={item} selected={draft.includes(item.value)} multiple={multiple} onPress={() => choose(item)} />}
        ListEmptyComponent={<Text className="py-4 font-vietnam text-body-md text-muted">{emptyMessage || 'Không có lựa chọn phù hợp.'}</Text>} />
      {onCreateOption && query.trim() && !all.some(o => normalize(o.label) === normalize(query)) ? <PrimaryBtn fullWidth title={`Thêm “${query.trim()}”`} variant="ghost" onPress={create} /> : null}
      {creationError ? <Text className="font-vietnam text-body-sm text-danger">{creationError}</Text> : null}
      {clearable ? <PrimaryBtn title="Bỏ lựa chọn" fullWidth variant="ghost" onPress={() => multiple ? setDraft([]) : onApply([])} /> : null}
      {multiple ? <PrimaryBtn fullWidth title={`Áp dụng (${draft.length})`} onPress={() => onApply(draft)} /> : null}
    </View>
  </AppSheet>;
}
