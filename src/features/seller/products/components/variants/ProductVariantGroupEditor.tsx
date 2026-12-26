
import { useState } from 'react';
import { Text, View } from 'react-native';
import { IconButton, Input } from '@/components/common';
import { Plus, Trash2 } from 'lucide-react-native';
import { useAppColors } from '@/hooks/use-app-colors';
import { SheetTextInput } from '@/components/forms/Input/SheetTextInput';
import type { ProductAxis } from '@/features/seller/products/schemas/product-draft.schema';
import { addVariantOption } from '@/features/seller/products/utils/product-variant-draft';
export function ProductVariantGroupEditor({ axis, index, onChange, onRemove, inSheet = true, disabled = false }: {
  axis: ProductAxis; index: number; onChange: (axis: ProductAxis) => void; onRemove?: () => void;
  inSheet?: boolean; disabled?: boolean;
}) {
  const [label, setLabel] = useState(''), [error, setError] = useState('');
  const colors = useAppColors();
  const add = (value: string) => { try { onChange(addVariantOption(axis, value)); setLabel(''); setError(''); } catch (e) { setError(e instanceof Error ? e.message : 'Không thể thêm phân loại.'); } };
  return <View className="gap-3 rounded-md border border-border bg-surface-container-low p-3">
    <View className="flex-row items-center justify-between">
      <Text className="font-vietnam text-label-lg text-ink">{`Nhóm phân loại ${index + 1}`}</Text>
      {onRemove ? <IconButton disabled={disabled} label={`Xóa nhóm ${index + 1}`} icon={<Trash2 size={18} color={colors.muted} />} onPress={onRemove} /> : null}</View>
    <Input inputComponent={inSheet ? SheetTextInput : undefined} label="Tên nhóm *" value={axis.name} editable={!disabled} maxLength={80} onChangeText={name => onChange({ ...axis, name })} placeholder="Ví dụ: Đóng gói" />
    <Text className="font-vietnam text-label-md text-ink">Các lựa chọn ({axis.options.length})</Text>
    {axis.options.map((option, optionIndex) => <ProductVariantOptionInput key={option.id} label={option.label} index={optionIndex} inSheet={inSheet} disabled={disabled}
      onChange={next => onChange({ ...axis, options: axis.options.map(o => o.id === option.id ? { ...o, label: next } : o) })}
      onRemove={() => onChange({ ...axis, options: axis.options.filter(o => o.id !== option.id) })} />)}
    <View className="flex-row items-center gap-1">
      <View className="min-w-0 flex-1">
        <Input inputComponent={inSheet ? SheetTextInput : undefined} editable={!disabled} value={label} maxLength={50} onChangeText={setLabel} placeholder="Ví dụ: Gói 500g" accessibilityLabel="Tên lựa chọn mới" onSubmitEditing={() => { if (!disabled) add(label); }} />
      </View>
      <IconButton label="Thêm lựa chọn" variant="filled" disabled={disabled || !label.trim()} icon={<Plus size={20} color={colors.onPrimary} />} onPress={() => add(label)} />
    </View>
    {error ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">{error}</Text> : null}
  </View>;
}

function ProductVariantOptionInput({ label, index, onChange, onRemove, inSheet, disabled }: {
  label: string; index: number; onChange: (label: string) => void; onRemove: () => void; inSheet: boolean; disabled: boolean;
}) {
  const colors = useAppColors();
  return <View className="flex-row items-center gap-1">
    <View className="min-w-0 flex-1">
      <Input inputComponent={inSheet ? SheetTextInput : undefined} editable={!disabled} value={label} maxLength={50}
        accessibilityLabel={`Lựa chọn ${index + 1}`} onChangeText={onChange} placeholder="Tên lựa chọn" />
    </View>
    <IconButton disabled={disabled} label={`Xóa lựa chọn ${index + 1}`} icon={<Trash2 size={18} color={colors.muted} />} onPress={onRemove} />
  </View>;
}
