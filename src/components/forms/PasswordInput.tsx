import { Eye, EyeOff } from "lucide-react-native";
import { useAppTranslation } from "@/localization/content";
import { forwardRef, useState, type ComponentRef } from "react";
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from "react-native";
import { FormField, type FormFieldProps } from "@/components/forms/FormField";
import { inputMetrics, useInputTheme } from "@/components/forms/theme";

export type FormPasswordInputProps = Omit<TextInputProps, "editable" | "secureTextEntry"> & Omit<FormFieldProps, "children"> & {
  disabled?: boolean;
};

export const PasswordInput = forwardRef<ComponentRef<typeof TextInput>, FormPasswordInputProps>(function PasswordInput({
  label, required, error, helperText, containerStyle, disabled, style, accessibilityHint,
  accessibilityLabel, onFocus, onBlur, ...props
}, ref) {
  const colors = useInputTheme();
  const { t } = useAppTranslation();
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  return <FormField label={label} required={required} error={error} helperText={helperText} containerStyle={containerStyle}>
    <View style={[styles.row, { backgroundColor: colors.surface, borderColor: error ? colors.danger : focused ? colors.primary : colors.inputBorder, opacity: disabled ? 0.5 : 1 }]}>
      <TextInput ref={ref} {...props} editable={!disabled} secureTextEntry={!visible} autoCapitalize={props.autoCapitalize ?? "none"} autoCorrect={props.autoCorrect ?? false} autoComplete={props.autoComplete ?? "current-password"} placeholderTextColor={props.placeholderTextColor ?? colors.muted} accessibilityLabel={accessibilityLabel ?? label} accessibilityHint={[accessibilityHint, error].filter(Boolean).join(". ") || undefined} accessibilityState={{ disabled, ...props.accessibilityState }} onFocus={(event) => { setFocused(true); onFocus?.(event); }} onBlur={(event) => { setFocused(false); onBlur?.(event); }} style={[styles.input, { color: colors.ink }, style]} />
      <Pressable accessibilityRole="button" accessibilityLabel={t(visible ? "common.hidePassword" : "common.showPassword")} disabled={disabled} onPress={() => setVisible((current) => !current)} style={styles.toggle}>
        {visible ? <EyeOff color={colors.muted} size={20} /> : <Eye color={colors.muted} size={20} />}
      </Pressable>
    </View>
  </FormField>;
});

const styles = StyleSheet.create({
  row: { minHeight: inputMetrics.height, borderWidth: 1, borderRadius: inputMetrics.radius, flexDirection: "row", alignItems: "center" },
  input: { flex: 1, minHeight: inputMetrics.height, paddingLeft: inputMetrics.horizontalPadding, fontFamily: "BeVietnamPro", fontSize: 14, lineHeight: 22 },
  toggle: { width: inputMetrics.height, height: inputMetrics.height, alignItems: "center", justifyContent: "center" },
});
