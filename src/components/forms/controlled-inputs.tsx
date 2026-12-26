/* eslint-disable react-hooks/refs -- RHF field.ref is a callback ref, not a read during render. */
import { useController, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { AppTextInput, type AppTextInputProps } from "@/components/forms/AppTextInput";
import { DateTimeInput, type DateTimeInputProps } from "@/components/forms/DateTimeInput";
import { PasswordInput, type FormPasswordInputProps } from "@/components/forms/PasswordInput";
import { SelectInput, type SelectInputProps } from "@/components/forms/SelectInput";

type ControllerProps<T extends FieldValues> = { name: FieldPath<T>; control: Control<T> };

export function ControlledTextInput<T extends FieldValues>({ name, control, ...props }: ControllerProps<T> & Omit<AppTextInputProps, "value" | "onChangeText" | "onBlur" | "error">) {
  const { field, fieldState } = useController({ name, control });
  return <AppTextInput {...props} ref={field.ref} value={field.value as string} onChangeText={field.onChange} onBlur={field.onBlur} error={fieldState.error?.message} />;
}

export function ControlledPasswordInput<T extends FieldValues>({ name, control, ...props }: ControllerProps<T> & Omit<FormPasswordInputProps, "value" | "onChangeText" | "onBlur" | "error">) {
  const { field, fieldState } = useController({ name, control });
  return <PasswordInput {...props} ref={field.ref} value={field.value as string} onChangeText={field.onChange} onBlur={field.onBlur} error={fieldState.error?.message} />;
}

export function ControlledDateTimeInput<T extends FieldValues>({ name, control, ...props }: ControllerProps<T> & Omit<DateTimeInputProps, "value" | "onChange" | "onBlur" | "error">) {
  const { field, fieldState } = useController({ name, control });
  return <DateTimeInput {...props} ref={field.ref} value={field.value as Date | null} onChange={field.onChange} onBlur={field.onBlur} error={fieldState.error?.message} />;
}

export function ControlledSelectInput<T extends FieldValues>({ name, control, ...props }: ControllerProps<T> & Omit<SelectInputProps, "value" | "onChange" | "onBlur" | "error">) {
  const { field, fieldState } = useController({ name, control });
  return <SelectInput {...props} ref={field.ref} value={field.value as string | null} onChange={field.onChange} onBlur={field.onBlur} error={fieldState.error?.message} />;
}
