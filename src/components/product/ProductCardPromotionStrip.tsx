import { useAppColors } from "@/hooks/use-app-colors";
import type { ProductPromotion } from "@/schemas/product-card.schema";
import { LinearGradient } from "expo-linear-gradient";
import { Clock3, Zap } from "lucide-react-native";
import { Text, View } from "react-native";

export function ProductCardPromotionStrip({ promotion, now, compact = false }: { promotion: ProductPromotion; now: number; compact?: boolean }) {
  const colors = useAppColors();
  const seconds = promotion.endsAt === undefined ? null : Math.max(0, Math.ceil((promotion.endsAt - now) / 1000));
  const days = seconds === null ? 0 : Math.floor(seconds / 86400);
  const parts = seconds === null ? [] : [Math.floor(seconds % 86400 / 3600), Math.floor(seconds % 3600 / 60), seconds % 60];
  const time = parts.map((value) => String(value).padStart(2, "0")).join(":");
  const shortTime = days ? `${days}n ${time.slice(0, 5)}` : time;
  return (
    <LinearGradient testID={`product-promotion-${promotion.id}`} colors={[colors.primary, colors.secondary]}
      start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
      style={{ minHeight: 22, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 4, paddingHorizontal: 8, paddingVertical: 4 }}>
      <View className="min-w-0 shrink flex-row items-center gap-0.5 rounded-full bg-surface px-1.5 py-0.5">
        <Zap size={9} color={colors.primary} fill={colors.primary} />
        <Text numberOfLines={1} className="shrink font-vietnam text-card-badge text-primary">{promotion.label}</Text>
      </View>
      {seconds !== null ? <View accessibilityLabel={`Kết thúc sau ${days ? `${days} ngày ` : ""}${time}`}
        className="shrink-0 flex-row items-center gap-0.5 rounded bg-primary px-1 py-0.5">
        {!compact ? <Clock3 size={9} color={colors.onPrimary} /> : null}
        <Text className="font-vietnam text-card-badge text-on-primary" style={{ fontVariant: ["tabular-nums"] }}>{shortTime}</Text>
      </View> : null}
    </LinearGradient>
  );
}
