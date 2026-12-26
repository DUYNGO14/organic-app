import { useRef, useState, type ComponentRef } from 'react';
import { Keyboard, Platform, Pressable, Text, TextInput, UIManager, View } from 'react-native';
import { Bold, Heading3, Italic, List, Underline } from 'lucide-react-native';
import { EnrichedTextInput, type EnrichedTextInputInstance, type OnChangeStateEvent } from "react-native-enriched-html";
import { FieldFrame } from '@/components/common';
import { useAppColors } from '@/hooks/use-app-colors';
import { descriptionText, textToDescription } from '@/features/seller/products/utils/product-html';

type Format = 'bold' | 'italic' | 'underline' | 'h3' | 'unorderedList';
const commands = { bold: 'toggleBold', italic: 'toggleItalic', underline: 'toggleUnderline', h3: 'toggleH3', unorderedList: 'toggleUnorderedList' } as const;
const formats: { id: Format; label: string; icon: typeof Bold }[] = [
  { id: 'bold', label: 'In đậm', icon: Bold }, { id: 'italic', label: 'In nghiêng', icon: Italic },
  { id: 'underline', label: 'Gạch chân', icon: Underline }, { id: 'h3', label: 'Tiêu đề', icon: Heading3 },
  { id: 'unorderedList', label: 'Danh sách chấm đầu dòng', icon: List },
];
function hasNativeEditor() {
  if (Platform.OS === 'web') return true;
  try {
    return !!UIManager.getViewManagerConfig('EnrichedTextInputView') || !!UIManager.getViewManagerConfig('RCTEnrichedTextInputView');
  } catch { return false; }
}
const nativeEditorAvailable = hasNativeEditor();

export function ProductDescriptionEditor({ value, onChange, disabled, error }: { value: string; onChange: (html: string) => void; disabled: boolean; error?: string }) {
  const colors = useAppColors();
  const editor = useRef<EnrichedTextInputInstance>(null);
  const plainInput = useRef<ComponentRef<typeof TextInput>>(null);
  const interacted = useRef(false);
  const [focused, setFocused] = useState(false);
  // The parent remounts this editor when loading another draft. Feeding edited
  // HTML back into defaultValue resets native selection and IME composition.
  const [initialContent] = useState(() => ({
    html: value || '<p></p>',
    text: descriptionText(value),
  }));
  const [state, setState] = useState<OnChangeStateEvent | null>(null);
  const toggle = (format: Format) => {
    interacted.current = true;
    editor.current?.[commands[format]]();
  };
  const dismissEditorKeyboard = () => {
    editor.current?.blur();
    plainInput.current?.blur();
    Keyboard.dismiss();
    setFocused(false);
  };
  return <View className="gap-2"><View className="flex-row items-center gap-2">
    <Text className="min-w-0 flex-1 font-vietnam text-label-md text-ink">Mô tả sản phẩm <Text className="text-danger">*</Text></Text>
    <Text className={`font-vietnam text-body-sm ${value.length > 50000 ? 'text-danger' : 'text-muted'}`}>{value.length}/50000</Text>
    {focused ? <Pressable accessibilityRole="button" accessibilityLabel="Đóng bàn phím mô tả sản phẩm"
      onPressIn={dismissEditorKeyboard} onPress={dismissEditorKeyboard}
      className="min-h-11 justify-center px-2"><Text className="font-vietnam text-label-md text-primary">Xong</Text></Pressable> : null}
  </View>
    <FieldFrame error={error} helperText={nativeEditorAvailable ? 'Chọn một đoạn văn bản để áp dụng định dạng.' : undefined}>
    <View className={`overflow-hidden rounded border bg-surface ${error ? 'border-danger' : 'border-border-strong'}`}>
      {nativeEditorAvailable ? <View className="flex-row flex-wrap gap-1 border-b border-border p-2">
        {formats.map(({ id, label, icon: Icon }) => {
          const active = state?.[id].isActive;
          return <Pressable key={id} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!active, disabled }} disabled={disabled} onPress={() => toggle(id)}
            className={`min-h-12 min-w-12 items-center justify-center rounded px-2 ${active ? 'bg-primary-container' : 'bg-surface'}`}>
            <Icon size={18} color={active ? colors.primary : colors.ink} />
          </Pressable>;
        })}
      </View> : null}
      {nativeEditorAvailable ? <EnrichedTextInput
        ref={editor}
        defaultValue={initialContent.html}
        editable={!disabled}
        placeholder="Mô tả đặc điểm, cách sử dụng và bảo quản sản phẩm"
        placeholderTextColor={colors.muted}
        allowFontScaling={false}
        style={{ minHeight: 150, paddingHorizontal: 14, paddingVertical: 12, color: colors.ink, fontSize: 14, lineHeight: 22, fontFamily: 'BeVietnamPro' }}
        htmlStyle={{ h1: { fontSize: 24, bold: true }, h2: { fontSize: 20, bold: true }, h3: { fontSize: 18, bold: true }, a: { color: colors.primary } }}
        onFocus={() => { interacted.current = true; setFocused(true); }}
        onBlur={() => setFocused(false)}
        onChangeHtml={event => { if (interacted.current) onChange(event.nativeEvent.value); }}
        onChangeState={event => setState(event.nativeEvent)}
      /> : <TextInput ref={plainInput} defaultValue={initialContent.text} onChangeText={text => onChange(textToDescription(text))}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} editable={!disabled} multiline textAlignVertical="top"
        placeholder="Mô tả đặc điểm, cách sử dụng và bảo quản sản phẩm" placeholderTextColor={colors.muted}
        maxFontSizeMultiplier={1.2} className="min-h-40 px-4 py-3 font-vietnam text-body-md text-ink" />}
    </View>
    {disabled ? <Text className="font-vietnam text-body-sm text-muted">Hiện không thể chỉnh sửa mô tả.</Text> : null}
  </FieldFrame></View>;
}
