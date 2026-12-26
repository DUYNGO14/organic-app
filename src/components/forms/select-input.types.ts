import type { FormFieldProps } from '@/components/forms/FormField';
export type SelectOption = { value: string; label: string; disabled?: boolean };
export type SelectBaseProps = Omit<FormFieldProps, 'children'> & {
  options: SelectOption[]; onBlur?: () => void; placeholder?: string; disabled?: boolean;
  accessibilityLabel?: string; accessibilityHint?: string; searchable?: boolean;
  onSearchChange?: (query: string) => void; onCreateOption?: (label: string) => SelectOption;
  loading?: boolean; emptyMessage?: string; clearable?: boolean;
};
export type SelectInputProps = SelectBaseProps & { value: string | null; onChange: (value: string | null) => void };
export type MultiSelectInputProps = SelectBaseProps & { value: string[]; onChange: (value: string[]) => void };
