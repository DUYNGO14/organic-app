import { FieldFrame } from "@/components/forms/Input/FieldFrame";
import { BaseInputProps } from "@/components/forms/Input/input.types";
import { InputControl } from "@/components/forms/Input/InputControl";
import { useAppColors } from "@/hooks/use-app-colors";
import { Eye,EyeOff } from "lucide-react-native";
import { useState,type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
Pressable,
View
} from "react-native";
import { twMerge } from "tailwind-merge";
export type PasswordInputProps = BaseInputProps & {
  leadingIcon?: ReactNode;
  showPasswordLabel?: string;
  hidePasswordLabel?: string;
};

export function PasswordInput({
  leadingIcon,
  showPasswordLabel,
  hidePasswordLabel,
  label,
  required,
  error,
  helperText,
  containerClassName,
  inputClassName = "",
  accessibilityLabel,
  onBlur,
  onFocus,
  ...inputProps
}: PasswordInputProps) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <FieldFrame label={label} required={required} error={error} helperText={helperText} className={containerClassName}>
      <View className={twMerge(
        "min-h-12 flex-row items-center rounded border border-border-strong bg-surface",
        focused && "border-primary",
        error && "border-danger",
      )}>
        {leadingIcon ? <View className="pl-4" aria-hidden>{leadingIcon}</View> : null}
        <InputControl
          accessibilityLabel={accessibilityLabel ?? label ?? t("common.password")}
          autoCapitalize="none"
          autoComplete="current-password"
          placeholder={t("common.enterYourPassword")}
          {...inputProps}
          className={twMerge("min-h-12 min-w-0 flex-1 px-4 py-3", leadingIcon && "pl-3", inputClassName)}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          secureTextEntry={!visible}
        />
        <Pressable
          accessibilityLabel={visible ? hidePasswordLabel ?? t("common.hidePassword") : showPasswordLabel ?? t("common.showPassword")}
          accessibilityRole="button"
          className="min-h-12 min-w-12 items-center justify-center"
          onPress={() => setVisible((current) => !current)}
        >
          {visible ? <EyeOff color={colors.muted} size={20} /> : <Eye color={colors.muted} size={20} />}
        </Pressable>
      </View>
    </FieldFrame>
  );
}
