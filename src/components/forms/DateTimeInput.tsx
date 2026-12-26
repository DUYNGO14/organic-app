import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { format } from "date-fns";
import { CalendarDays, Clock3 } from "lucide-react-native";
import { getFormattingLocale } from "@/localization";
import { useAppTranslation } from "@/localization/content";
import { forwardRef, useImperativeHandle, useState } from "react";
import { Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { FullWindowOverlay } from "react-native-screens";
import { FormField, type FormFieldProps } from "@/components/forms/FormField";
import { inputMessagesVi } from "@/components/forms/messages.vi";
import { inputMetrics, useInputTheme } from "@/components/forms/theme";

export type PickerFocusHandle = { focus: () => void };
export type DateTimeInputProps = Omit<FormFieldProps, "children"> & {
  value: Date | null;
  onChange: (value: Date | null) => void;
  onBlur?: () => void;
  mode?: "date" | "time" | "datetime";
  minimumDate?: Date;
  maximumDate?: Date;
  placeholder?: string;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  pickerTitle?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  pickerLocale?: string;
};

export const DateTimeInput = forwardRef<PickerFocusHandle, DateTimeInputProps>(function DateTimeInput({
  value, onChange, onBlur, mode = "date", minimumDate, maximumDate, placeholder,
  disabled, label, required, error, helperText, containerStyle, accessibilityLabel, accessibilityHint,
  pickerTitle, confirmLabel = inputMessagesVi.done, cancelLabel = inputMessagesVi.cancel, pickerLocale,
}, ref) {
  const colors = useInputTheme();
  const { localize } = useAppTranslation();
  const effectivePickerLocale = pickerLocale ?? getFormattingLocale();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value ?? new Date());
  const datePattern = getFormattingLocale() === "en-US" ? "MM/dd/yyyy" : "dd/MM/yyyy";
  const pattern = mode === "date" ? datePattern : mode === "time" ? "HH:mm" : `${datePattern} HH:mm`;
  const display = value ? format(value, pattern) : localize(placeholder ?? (mode === "time" ? inputMessagesVi.chooseTime : inputMessagesVi.chooseDate));
  const inRange = (date: Date) => (!minimumDate || date >= minimumDate) && (!maximumDate || date <= maximumDate);
  const close = () => { setOpen(false); onBlur?.(); };
  const begin = () => {
    if (disabled) return;
    const proposed = value ?? new Date();
    const initial = maximumDate && proposed > maximumDate ? maximumDate
      : minimumDate && proposed < minimumDate ? minimumDate
      : proposed;
    setDraft(initial);
    if (Platform.OS !== "android") { setOpen(true); return; }
    const openTime = (selectedDay: Date) => {
      DateTimePickerAndroid.open({
        value: selectedDay, mode: "time", is24Hour: true,
        positiveButton: { label: localize(confirmLabel) }, negativeButton: { label: localize(cancelLabel) },
        onValueChange: (_event, selectedTime) => {
          const result = new Date(selectedDay);
          result.setHours(selectedTime.getHours(), selectedTime.getMinutes(), 0, 0);
          if (inRange(result)) onChange(result);
          onBlur?.();
        },
        onDismiss: () => onBlur?.(),
      });
    };
    if (mode === "time") { openTime(initial); return; }
    DateTimePickerAndroid.open({
      value: initial, mode: "date", display: "spinner", minimumDate, maximumDate,
      positiveButton: { label: localize(confirmLabel) }, negativeButton: { label: localize(cancelLabel) },
      onValueChange: (_event, selectedDay) => {
        if (mode === "datetime") {
          const combined = new Date(selectedDay);
          combined.setHours(initial.getHours(), initial.getMinutes(), 0, 0);
          openTime(combined);
        } else {
          if (inRange(selectedDay)) onChange(selectedDay);
          onBlur?.();
        }
      },
      onDismiss: () => onBlur?.(),
    });
  };
  useImperativeHandle(ref, () => ({ focus: begin }));
  const pickerOverlay = (
    <View accessibilityViewIsModal onAccessibilityEscape={close} style={[mode === "date" ? styles.centerOverlay : styles.overlay, { backgroundColor: colors.modalScrim }]}>
      <View style={[mode === "date" ? styles.centerDialog : styles.sheet, { backgroundColor: colors.surface }]}>
        {mode === "date" ? <Text style={[styles.title, { color: colors.ink }]}>{localize(pickerTitle ?? label ?? inputMessagesVi.chooseDate)}</Text> : null}
        {mode !== "date" ? <View style={styles.actions}>
          <Pressable accessibilityRole="button" onPress={close}><Text style={[styles.action, { color: colors.muted }]}>{localize(cancelLabel)}</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => { if (inRange(draft)) onChange(draft); close(); }}><Text style={[styles.action, { color: colors.primary }]}>{localize(confirmLabel)}</Text></Pressable>
        </View> : null}
        <DateTimePicker value={draft} mode={mode} display="spinner" locale={mode === "date" ? effectivePickerLocale : "en_GB"} themeVariant={colors.isDark ? "dark" : "light"} minimumDate={minimumDate} maximumDate={maximumDate} onValueChange={(_event, selected) => setDraft(selected)} style={mode === "date" ? styles.datePicker : undefined} />
        {mode === "date" ? <View style={[styles.dialogActions, { borderTopColor: colors.border }]}>
          <Pressable accessibilityRole="button" onPress={close} style={[styles.dialogButton, { borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: colors.border }]}><Text style={[styles.dialogButtonText, { color: colors.ink }]}>{localize(cancelLabel)}</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => { if (inRange(draft)) onChange(draft); close(); }} style={styles.dialogButton}><Text style={[styles.dialogButtonText, { color: colors.primary }]}>{localize(confirmLabel)}</Text></Pressable>
        </View> : null}
      </View>
    </View>
  );
  return <FormField label={label} required={required} error={error} helperText={helperText} containerStyle={containerStyle}>
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} accessibilityHint={[accessibilityHint, error].filter(Boolean).join(". ") || undefined} accessibilityState={{ disabled }} disabled={disabled} onPress={begin} style={[styles.trigger, { backgroundColor: colors.surface, borderColor: error ? colors.danger : colors.inputBorder, opacity: disabled ? 0.5 : 1 }]}>
      <Text style={[styles.value, { color: value ? colors.ink : colors.muted }]}>{display}</Text>
      {mode === "time" ? <Clock3 size={18} color={colors.primary} /> : <CalendarDays size={18} color={colors.primary} />}
    </Pressable>
    {open ? Platform.OS === "ios" ? <FullWindowOverlay>{pickerOverlay}</FullWindowOverlay> : <Modal visible transparent animationType={mode === "date" ? "fade" : "slide"} onRequestClose={close}>{pickerOverlay}</Modal> : null}
  </FormField>;
});

/** A calendar date for an API payload, using the device's local calendar day. */
export function formatApiDate(date: Date): string { return format(date, "yyyy-MM-dd"); }

const styles = StyleSheet.create({
  trigger: { height: inputMetrics.height, borderRadius: inputMetrics.radius, borderWidth: 1, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: inputMetrics.spacing },
  value: { flex: 1, fontFamily: "BeVietnamPro", fontSize: 14, lineHeight: 22 },
  overlay: { flex: 1, justifyContent: "flex-end" },
  centerOverlay: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 },
  sheet: { borderTopLeftRadius: inputMetrics.sheetRadius, borderTopRightRadius: inputMetrics.sheetRadius, padding: inputMetrics.horizontalPadding, paddingBottom: 32 },
  centerDialog: { width: "100%", maxWidth: 448, borderRadius: inputMetrics.sheetRadius, overflow: "hidden" },
  title: { fontFamily: "BeVietnamPro", fontSize: 18, lineHeight: 26, fontWeight: "500", textAlign: "center", paddingHorizontal: 16, paddingTop: 20 },
  datePicker: { height: 216 },
  dialogActions: { flexDirection: "row", borderTopWidth: StyleSheet.hairlineWidth },
  dialogButton: { flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center" },
  dialogButtonText: { fontFamily: "BeVietnamPro", fontSize: 14, lineHeight: 20, fontWeight: "600" },
  actions: { flexDirection: "row", justifyContent: "space-between", marginBottom: inputMetrics.spacing },
  action: { fontFamily: "BeVietnamPro", fontSize: 14, lineHeight: 20, fontWeight: "600", padding: inputMetrics.spacing },
});
