import { useImperativeHandle, useState, type Ref } from 'react';
import { Keyboard, Pressable, Text } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { FormField } from '@/components/forms/FormField';
import { useInputTheme } from '@/components/forms/theme';
import { SelectOptionsSheet } from '@/components/forms/SelectOptionsSheet';
import type { SelectBaseProps, SelectOption } from '@/components/forms/select-input.types';
import type { PickerFocusHandle } from '@/components/forms/DateTimeInput';
import { useAppTranslation } from '@/localization/content';
export function SelectControl({ selected, onApply, multiple = false, pickerRef, ...props }: SelectBaseProps & {
  selected: string[]; onApply: (values: string[]) => void; multiple?: boolean; pickerRef?: Ref<PickerFocusHandle>;
}) {
  const [open, setOpen] = useState(false), [localOptions, setLocalOptions] = useState<SelectOption[]>([]);
  const colors = useInputTheme();
  const { localize, t } = useAppTranslation();
  const options = [...props.options, ...localOptions.filter(o => !props.options.some(p => p.value === o.value))];
  const labels = selected.map(value => localize(options.find(o => o.value === value)?.label ?? value));
  const begin = () => { if (!props.disabled) { Keyboard.dismiss(); setOpen(true); } };
  const close = () => { Keyboard.dismiss(); setOpen(false); props.onBlur?.(); props.onSearchChange?.(''); };
  useImperativeHandle(pickerRef, () => ({ focus: begin }));
  return <FormField label={props.label} required={props.required} error={props.error} helperText={props.helperText} containerStyle={props.containerStyle}>
    <Pressable accessibilityRole="button" accessibilityLabel={props.accessibilityLabel ?? props.label} accessibilityHint={props.accessibilityHint} accessibilityState={{ disabled: props.disabled }} disabled={props.disabled} onPress={begin}
      className="h-12 min-w-0 flex-row items-center gap-2 rounded border px-3" style={{ borderColor: props.error ? colors.danger : colors.inputBorder, backgroundColor: colors.surface, opacity: props.disabled ? 0.5 : 1 }}>
      <Text numberOfLines={1} ellipsizeMode="tail" maxFontSizeMultiplier={1.2} className="min-w-0 flex-1 font-vietnam text-body-md" style={{ color: labels.length ? colors.ink : colors.muted }}>{labels.length > 2 ? `${labels.slice(0, 2).join(', ')} (+${labels.length - 2})` : labels.join(', ') || props.placeholder || t('common.selectValue')}</Text><ChevronDown color={colors.muted} size={20} style={{ flexShrink: 0 }} />
    </Pressable>
    {open ? <SelectOptionsSheet {...props} options={options} selected={selected} multiple={multiple} onClose={close}
        onCreateOption={props.onCreateOption ? label => { const option = props.onCreateOption!(label); setLocalOptions(current => [...current.filter(o => o.value !== option.value), option]); return option; } : undefined}
        onApply={values => { onApply(values); close(); }} /> : null}
  </FormField>;
}
