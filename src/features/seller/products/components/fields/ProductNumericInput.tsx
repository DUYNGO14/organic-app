import { useContext, useState } from 'react';
import { SheetTextInput } from '@/components/forms/Input/SheetTextInput';
import { ProductSkuInputContext } from '@/features/seller/products/contexts/product-sku-input-context';
import { Input, FieldFrame } from '@/components/common';
import { Text, View } from 'react-native';
export function ProductNumericInput({ value, onChange, label, disabled, error, suffix, formatThousands, placeholder }: { value?: number; onChange: (v: number | undefined) => void; label: string; disabled?: boolean; error?: string; suffix?: string; formatThousands?: boolean; placeholder?: string }) {
  const [text, setText] = useState(value == null ? '' : String(value)), [focused, setFocused] = useState(false);
  const inSheet = useContext(ProductSkuInputContext);
  const display = value == null ? '' : formatThousands && Number.isFinite(value) ? value.toLocaleString('vi-VN') : String(value);
  return <FieldFrame label={label || undefined} error={error}><View className="relative">
    <Input inputComponent={inSheet ? SheetTextInput : undefined} accessibilityLabel={label || placeholder} placeholder={placeholder} value={focused ? text : display} editable={!disabled} inputClassName={`${suffix ? 'pr-10' : ''} ${error ? 'border-danger' : ''}`} keyboardType="decimal-pad" onFocus={() => { setText(value == null ? '' : String(value)); setFocused(true); }} onBlur={() => setFocused(false)}
      onChangeText={next => { setText(next); onChange(next.trim() ? Number(next.replace(',', '.')) : undefined); }} />
    {suffix ? <View pointerEvents="none" className="absolute bottom-0 right-3 top-0 justify-center"><Text className="font-vietnam text-body-sm text-muted">{suffix}</Text></View> : null}
  </View></FieldFrame>;
}
