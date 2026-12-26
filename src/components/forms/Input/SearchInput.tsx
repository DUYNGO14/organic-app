import { FieldFrame } from "@/components/forms/Input/FieldFrame";
import { SwappableInputProps } from "@/components/forms/Input/input.types";
import { InputControl } from "@/components/forms/Input/InputControl";
import { useAppColors } from "@/hooks/use-app-colors";
import { Search,X } from "lucide-react-native";
import { type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
Pressable,
View
} from "react-native";
import { twMerge } from "tailwind-merge";
export type SearchInputProps = SwappableInputProps & {
  onClear?: () => void;
  leadingIcon?: ReactNode;
  trailingAccessory?: ReactNode;
  inputWrapperClassName?: string;
};

export function SearchInput({
  onClear,
  leadingIcon,
  trailingAccessory,
  value,
  label,
  required,
  inputComponent,
  error,
  helperText,
  containerClassName,
  inputWrapperClassName = "",
  accessibilityLabel,
  inputClassName = "",
  ...inputProps
}: SearchInputProps) {
  const { t } = useTranslation();
  const colors = useAppColors();
  return (
    <FieldFrame label={label} required={required} error={error} helperText={helperText} className={containerClassName}>
      <View
        className={twMerge(
          "h-12 flex-row items-center rounded-full border border-border-strong bg-surface px-4 focus-within:border-primary",
          inputWrapperClassName,
        )}
      >
        {leadingIcon ?? <Search color={colors.muted} size={19} />}
        <InputControl
          inputComponent={inputComponent}
          accessibilityLabel={accessibilityLabel ?? label ?? t("common.search")}
          autoCapitalize="none"
          clearButtonMode="never"
          placeholder={t("common.searchProducts")}
          returnKeyType="search"
          {...inputProps}
          className={`h-full min-w-0 flex-1 px-3 ${inputClassName}`}
          value={value}
        />
        {Boolean(value) && onClear ? (
          <Pressable
            accessibilityLabel={t("common.clearSearch")}
            accessibilityRole="button"
            className="h-9 w-9 items-center justify-center"
            hitSlop={8}
            onPress={onClear}
          >
            <X color={colors.muted} size={18} />
          </Pressable>
        ) : null}
        {trailingAccessory}
      </View>
    </FieldFrame>
  );
}
