import { Check, ChevronDown } from "lucide-react-native";
import { useAppTranslation } from "@/localization/content";
import { forwardRef, useImperativeHandle, useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FormField, type FormFieldProps } from "./FormField";
import { inputMessagesVi } from "./messages.vi";
import { inputMetrics, useInputTheme } from "./theme";
import type { PickerFocusHandle } from "./DateTimeInput";

export type SelectOption = { value: string; label: string; disabled?: boolean };
export type SelectInputProps = Omit<FormFieldProps, "children"> & {
  value: string | null;
  onChange: (value: string | null) => void;
  onBlur?: () => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
};

export const SelectInput = forwardRef<PickerFocusHandle, SelectInputProps>(function SelectInput({
  value, onChange, onBlur, options, placeholder = inputMessagesVi.choose, disabled,
  label, required, error, helperText, containerStyle, accessibilityLabel, accessibilityHint,
}, ref) {
  const colors = useInputTheme();
  const { localize } = useAppTranslation();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);
  const begin = () => { if (!disabled) setOpen(true); };
  const close = () => { setOpen(false); onBlur?.(); };
  useImperativeHandle(ref, () => ({ focus: begin }));
  return <FormField label={label} required={required} error={error} helperText={helperText} containerStyle={containerStyle}>
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} accessibilityHint={[accessibilityHint, error].filter(Boolean).join(". ") || undefined} accessibilityState={{ disabled }} disabled={disabled} onPress={begin} style={[styles.trigger, { backgroundColor: colors.surface, borderColor: error ? colors.danger : colors.inputBorder, opacity: disabled ? 0.5 : 1 }]}>
      <Text style={[styles.value, { color: selected ? colors.ink : colors.muted }]}>{localize(selected?.label ?? placeholder)}</Text><ChevronDown size={20} color={colors.muted} />
    </Pressable>
    <Modal visible={open} transparent animationType="slide" onRequestClose={close}>
      <View style={[styles.overlay, { backgroundColor: colors.modalScrim }]}><View style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.header}><Text style={[styles.title, { color: colors.ink }]}>{localize(label ?? "")}</Text><Pressable accessibilityRole="button" onPress={close}><Text style={[styles.title, { color: colors.primary }]}>{localize(inputMessagesVi.done)}</Text></Pressable></View>
        <FlatList data={options} keyExtractor={(item) => item.value} style={styles.list} renderItem={({ item }) => <Pressable accessibilityRole="radio" accessibilityState={{ checked: item.value === value, disabled: item.disabled }} disabled={item.disabled} onPress={() => { onChange(item.value); close(); }} style={[styles.option, { borderBottomColor: colors.border, opacity: item.disabled ? 0.4 : 1 }]}><Text style={[styles.value, { color: colors.ink }]}>{localize(item.label)}</Text>{item.value === value ? <Check size={20} color={colors.primary} /> : null}</Pressable>} />
      </View></View>
    </Modal>
  </FormField>;
});

const styles = StyleSheet.create({
  trigger: { height: inputMetrics.height, borderRadius: inputMetrics.radius, borderWidth: 1, paddingHorizontal: inputMetrics.horizontalPadding, flexDirection: "row", alignItems: "center", gap: inputMetrics.spacing },
  value: { flex: 1, fontFamily: "BeVietnamPro", fontSize: 14, lineHeight: 22 },
  overlay: { flex: 1, justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: inputMetrics.sheetRadius, borderTopRightRadius: inputMetrics.sheetRadius, paddingHorizontal: inputMetrics.horizontalPadding },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 16 },
  title: { fontFamily: "BeVietnamPro", fontSize: 14, lineHeight: 20, fontWeight: "600" },
  list: { maxHeight: 360 },
  option: { minHeight: 52, flexDirection: "row", alignItems: "center", borderBottomWidth: StyleSheet.hairlineWidth, gap: 8 },
});
