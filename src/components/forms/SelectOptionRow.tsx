import { Pressable, Text } from 'react-native';
import { Check } from 'lucide-react-native';
import { useInputTheme } from '@/components/forms/theme';
import type { SelectOption } from '@/components/forms/select-input.types';
import { useAppTranslation } from '@/localization/content';
export function SelectOptionRow({ option, selected, multiple, onPress }: { option: SelectOption; selected: boolean; multiple: boolean; onPress: () => void }) {
  const colors = useInputTheme();
  const { localize } = useAppTranslation();
  return <Pressable accessibilityRole={multiple ? 'checkbox' : 'radio'} accessibilityState={{ checked: selected, disabled: option.disabled }}
    disabled={option.disabled} onPress={onPress} className="min-h-12 flex-row items-center gap-2 border-b border-border py-3">
    <Text maxFontSizeMultiplier={1.2} className="flex-1 font-vietnam text-body-md" style={{ color: colors.ink, opacity: option.disabled ? 0.4 : 1 }}>{localize(option.label)}</Text>
    {selected ? <Check size={20} color={colors.primary} /> : null}
  </Pressable>;
}
