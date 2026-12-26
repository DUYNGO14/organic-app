import { FieldFrame } from "@/components/forms/Input/FieldFrame";
import { InputVariant } from "@/components/forms/Input/input.types";
import { useRef,type ComponentRef } from "react";
import { useTranslation } from "react-i18next";
import {
Pressable,
Text,
TextInput,
View
} from "react-native";
import { twMerge } from "tailwind-merge";
export type OTPInputProps = {
  value: string;
  onChangeText: (value: string) => void;
  length?: number;
  label?: string;
  required?: boolean;
  error?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  variant?: InputVariant;
  className?: string;
};

export function OTPInput({
  value,
  onChangeText,
  length = 6,
  label: suppliedLabel,
  required,
  error,
  autoFocus = false,
  disabled = false,
  variant = "default",
  className = "",
}: OTPInputProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const { t } = useTranslation();
  const label = suppliedLabel ?? t("common.verificationCode");
  const digits = value.replace(/\D/g, "").slice(0, length);
  const inset = variant === "inset";

  return (
    <FieldFrame label={label} required={required} error={error} className={className}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={disabled}
        onPress={() => inputRef.current?.focus()}
        className="relative flex-row justify-between gap-2"
      >
        {Array.from({ length }, (_, index) => {
          const digit = digits[index] ?? "";
          const isActive = index === digits.length;
          return (
            <View
              key={index}
              className={twMerge(
                "min-w-0 flex-1 items-center justify-center rounded-lg border",
                inset ? "min-h-14 bg-surface-container-low/90" : "h-14 bg-surface",
                error ? "border-danger" : isActive ? "border-primary" : "border-border-strong",
                !error && inset && isActive && "bg-primary/10",
              )}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              {inset && !digit ? (
                <View className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-primary" : "bg-muted/40"}`} />
              ) : (
                <Text className="font-vietnam text-headline-sm text-ink">
                  {digit}
                </Text>
              )}
            </View>
          );
        })}
        <TextInput
          ref={inputRef}
          accessibilityLabel={label}
          accessibilityState={{ disabled }}
          autoComplete="one-time-code"
          autoFocus={autoFocus}
          caretHidden
          editable={!disabled}
          keyboardType="number-pad"
          maxLength={length}
          onChangeText={(text) => onChangeText(text.replace(/\D/g, "").slice(0, length))}
          selection={{ start: digits.length, end: digits.length }}
          selectionColor="transparent"
          style={{ position: "absolute", inset: 0, opacity: 0 }}
          underlineColorAndroid="transparent"
          value={digits}
        />
      </Pressable>
    </FieldFrame>
  );
}
