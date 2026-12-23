import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { AppTextInput } from '@/components/common';
import { useState } from 'react';

export function LogisticsNumberField<T extends FieldValues>({ control, name, label, required, disabled, integer }: {
  control: Control<T>; name: FieldPath<T>; label: string; required?: boolean; disabled?: boolean; integer?: boolean;
}) {
  const { field, fieldState } = useController({ control, name });
  const [draft, setDraft] = useState<{ text: string; parsed: number | undefined }>();
  return <AppTextInput label={label} required={required} disabled={disabled} type="number" keyboardType={integer ? 'number-pad' : 'decimal-pad'}
    value={draft && Object.is(draft.parsed, field.value) ? draft.text : field.value == null ? '' : String(field.value)} onBlur={field.onBlur} error={fieldState.error?.message}
    onChangeText={text => {
      const parsed = text.trim() === '' ? undefined : Number(text.replace(',', '.'));
      setDraft({ text, parsed });
      field.onChange(parsed);
    }} />;
}
