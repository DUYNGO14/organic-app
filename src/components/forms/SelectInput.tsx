import { forwardRef } from 'react';
import { SelectControl } from '@/components/forms/SelectControl';
import type { PickerFocusHandle } from '@/components/forms/DateTimeInput';
import type { SelectInputProps, MultiSelectInputProps } from '@/components/forms/select-input.types';
export type { SelectOption, SelectInputProps, MultiSelectInputProps } from '@/components/forms/select-input.types';
export const SelectInput = forwardRef<PickerFocusHandle, SelectInputProps>(function SelectInput({ value, onChange, ...props }, ref) {
  return <SelectControl {...props} pickerRef={ref} selected={value == null ? [] : [value]} onApply={values => onChange(values[0] ?? null)} />;
});
export const MultiSelectInput = forwardRef<PickerFocusHandle, MultiSelectInputProps>(function MultiSelectInput({ value, onChange, ...props }, ref) {
  return <SelectControl {...props} pickerRef={ref} multiple selected={value} onApply={onChange} />;
});
