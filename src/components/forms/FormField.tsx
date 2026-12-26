import { CircleAlert } from "lucide-react-native";
import { useAppTranslation } from "@/localization/content";
import type { ReactNode } from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { useInputTheme, inputMetrics } from "@/components/forms/theme";

export type FormFieldProps = {
  label?: string;
  required?: boolean;
  helperText?: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
};

export function FormField({ label, required, helperText, error, containerStyle, children }: FormFieldProps) {
  const { localize } = useAppTranslation();
  const colors = useInputTheme();
  return <View style={[styles.container, containerStyle]}>
    {label ? <Text style={[styles.label, { color: colors.ink }]}>{localize(label)}{required ? <Text style={{ color: colors.danger }}> *</Text> : null}</Text> : null}
    {children}
    {error ? <View style={styles.message} accessibilityRole="alert"><CircleAlert size={15} color={colors.danger} /><Text style={[styles.caption, { color: colors.danger, flex: 1 }]}>{localize(error)}</Text></View>
      : helperText ? <Text style={[styles.caption, { color: colors.muted }]}>{localize(helperText)}</Text> : null}
  </View>;
}

const styles = StyleSheet.create({
  container: { gap: inputMetrics.spacing },
  label: { fontFamily: "BeVietnamPro", fontSize: 13, lineHeight: 18, fontWeight: "500" },
  message: { flexDirection: "row", alignItems: "flex-start", gap: inputMetrics.compactSpacing },
  caption: { fontFamily: "BeVietnamPro", fontSize: 12, lineHeight: 18 },
});
