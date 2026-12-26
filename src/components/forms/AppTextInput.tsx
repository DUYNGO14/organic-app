import { forwardRef, useState, type ComponentRef, type ReactNode } from "react";
import { StyleSheet, TextInput, View, type TextInputProps } from "react-native";
import { FormField, type FormFieldProps } from "@/components/forms/FormField";
import { inputMetrics, useInputTheme } from "@/components/forms/theme";

export type AppTextInputProps = Omit<TextInputProps, "editable"> & Omit<FormFieldProps, "children"> & {
  type?: "text" | "email" | "number" | "phone";
  disabled?: boolean;
  rightAccessory?: ReactNode;
};

export const AppTextInput = forwardRef<ComponentRef<typeof TextInput>, AppTextInputProps>(function AppTextInput({
  type = "text", label, required, helperText, error, containerStyle, disabled, style, rightAccessory,
  accessibilityLabel, accessibilityHint, onFocus, onBlur, ...props
}, ref) {
  const colors = useInputTheme();
  const [focused, setFocused] = useState(false);
  const keyboardType = type === "email" ? "email-address" : type === "phone" ? "phone-pad" : type === "number" ? "decimal-pad" : "default";
  return <FormField label={label} required={required} error={error} helperText={helperText} containerStyle={containerStyle}>
    <View>
    <TextInput
      ref={ref}
      {...props}
      editable={!disabled}
      keyboardType={props.keyboardType ?? keyboardType}
      autoCapitalize={props.autoCapitalize ?? (type === "email" || type === "phone" || type === "number" ? "none" : "sentences")}
      autoCorrect={props.autoCorrect ?? (type === "text")}
      autoComplete={props.autoComplete ?? (type === "email" ? "email" : type === "phone" ? "tel" : undefined)}
      placeholderTextColor={props.placeholderTextColor ?? colors.muted}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={[accessibilityHint, error].filter(Boolean).join(". ") || undefined}
      accessibilityState={{ disabled, ...props.accessibilityState }}
      onFocus={(event) => { setFocused(true); onFocus?.(event); }}
      onBlur={(event) => { setFocused(false); onBlur?.(event); }}
      style={[styles.input, rightAccessory ? styles.withAccessory : null, { color: colors.ink, backgroundColor: colors.surface, borderColor: error ? colors.danger : focused ? colors.primary : colors.inputBorder, opacity: disabled ? 0.5 : 1 }, style]}
    />
    {rightAccessory ? <View style={styles.accessory}>{rightAccessory}</View> : null}
    </View>
  </FormField>;
});

const styles = StyleSheet.create({
  input: { minHeight: inputMetrics.height, borderWidth: 1, borderRadius: inputMetrics.radius, paddingHorizontal: inputMetrics.horizontalPadding, fontFamily: "BeVietnamPro", fontSize: 14, lineHeight: 22 },
  withAccessory: { paddingRight: 104 },
  accessory: { position: "absolute", right: 8, top: 0, bottom: 0, justifyContent: "center" },
});
