import { FieldFrame } from "@/components/forms/Input/FieldFrame";
import { InputVariant,SwappableInputProps } from "@/components/forms/Input/input.types";
import { InputControl } from "@/components/forms/Input/InputControl";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
Text,
View
} from "react-native";
import { twMerge } from "tailwind-merge";
export type PhoneInputProps = SwappableInputProps & {
  countryCode?: string;
  variant?: InputVariant;
};

export function PhoneInput({ countryCode = "+84", variant = "default", ...props }: PhoneInputProps) {
  const { t } = useTranslation();
  const {
    label,
    required,
    error,
    helperText,
    containerClassName,
    inputClassName,
    accessibilityLabel,
    inputComponent,
    onBlur,
    onFocus,
    ...inputProps
  } = props;
  const [focused, setFocused] = useState(false);
  const inset = variant === "inset";

  return (
    <FieldFrame
      label={label}
      required={required}
      error={error}
      helperText={helperText}
      className={containerClassName}
    >
      <View className={twMerge(
        "flex-row items-center rounded-lg border",
        inset ? "min-h-14 bg-surface-container-low/90" : "h-12 bg-surface",
        error ? "border-danger" : focused && inset ? "border-primary" : "border-border-strong",
      )}>
        <Text className={inset
          ? "border-r border-border-strong px-4 font-vietnam text-label-lg text-primary"
          : "pl-4 font-vietnam text-body-md text-muted"}>
          {countryCode}
        </Text>
        <InputControl
          inputComponent={inputComponent}
          accessibilityLabel={accessibilityLabel ?? label ?? t("common.phoneNumber")}
          autoComplete="tel"
          keyboardType="phone-pad"
          placeholder="912 345 678"
          textContentType="telephoneNumber"
          {...inputProps}
          className={twMerge("min-w-0 flex-1 px-3", inset ? "min-h-14 py-3" : "h-full", inputClassName)}
          onBlur={(event) => {
            if(inset) setFocused(false);
            onBlur?.(event);
          }}
          onFocus={(event) => {
            if(inset) setFocused(true);
            onFocus?.(event);
          }}
        />
      </View>
    </FieldFrame>
  );
}
