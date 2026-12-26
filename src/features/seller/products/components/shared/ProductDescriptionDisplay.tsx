import { Platform, Text, UIManager } from 'react-native';
import { EnrichedText } from 'react-native-enriched-html';
import { useAppColors } from '@/hooks/use-app-colors';
import { descriptionText } from '@/features/seller/products/utils/product-html';
function supportsDisplay() {
  if (Platform.OS === 'web') return true;
  try { return !!UIManager.getViewManagerConfig('EnrichedTextView'); } catch { return false; }
}
const supported = supportsDisplay();
export function ProductDescriptionDisplay({ html }: { html: string }) {
  const colors = useAppColors();
  return supported ? <EnrichedText style={{ color: colors.ink, fontFamily: 'BeVietnamPro', fontSize: 14 }}>{html}</EnrichedText>
    : <Text className="font-vietnam text-body-md text-ink">{descriptionText(html) || 'Chưa có mô tả'}</Text>;
}
