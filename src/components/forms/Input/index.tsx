import { FieldFrame } from "@/components/forms/Input/FieldFrame";
import { SwappableInputProps } from "@/components/forms/Input/input.types";
import { InputControl } from "@/components/forms/Input/InputControl";
import { twMerge } from "tailwind-merge";
export function Input({
  label,
  required,
  error,
  helperText,
  containerClassName,
  inputClassName,
  inputComponent,
  ...props
}: SwappableInputProps) {
  return (
    <FieldFrame label={label} required={required} error={error} helperText={helperText} className={containerClassName}>
      <InputControl
        inputComponent={inputComponent}
        accessibilityLabel={label}
        className={twMerge(
          "min-h-12 rounded border bg-surface px-4 py-3",
          error ? "border-danger" : "border-border-strong focus:border-primary",
          inputClassName,
        )}
        {...props}
      />
    </FieldFrame>
  );
}

export const TextField = Input;
export { FieldFrame } from "@/components/forms/Input/FieldFrame";
export { OTPInput,type OTPInputProps } from "@/components/forms/Input/OTPInput";
export { PasswordInput,type PasswordInputProps } from "@/components/forms/Input/PasswordInput";
export { PhoneInput,type PhoneInputProps } from "@/components/forms/Input/PhoneInput";
export { SearchInput,type SearchInputProps } from "@/components/forms/Input/SearchInput";
