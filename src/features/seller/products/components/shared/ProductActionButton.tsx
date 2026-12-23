import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import { useAppColors } from '@/hooks/use-app-colors';

export function ProductActionButton({ label, icon: Icon, onPress, tone = 'secondary', disabled, loading, compact }: {
  label: string; icon?: LucideIcon; onPress: () => void; tone?: 'primary' | 'secondary' | 'quiet' | 'danger'; disabled?: boolean; loading?: boolean; compact?: boolean;
}) {
  const colors = useAppColors(), blocked = disabled || loading;
  const color = tone === 'primary' ? colors.onPrimary : tone === 'danger' ? colors.danger : tone === 'quiet' ? colors.muted : colors.ink;
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!blocked, busy: !!loading }} disabled={blocked} onPress={onPress}
    className={`min-h-12 min-w-0 flex-row items-center justify-center gap-2 rounded-md ${compact ? 'px-2 py-2' : 'px-4 py-3'} ${tone === 'primary' ? 'bg-primary' : tone === 'secondary' ? 'border border-border-strong bg-surface' : 'bg-transparent'} ${blocked ? 'opacity-40' : 'active:opacity-70'}`}>
    {loading ? <ActivityIndicator size="small" color={color} /> : Icon ? <Icon size={18} strokeWidth={1.8} color={color} /> : null}
    <Text numberOfLines={1} maxFontSizeMultiplier={1.2} className="shrink font-vietnam text-label-md" style={{ color }}>{label}</Text>
  </Pressable>;
}
