import { Text, View } from "react-native";

export function ProductSaleCountdown({ seconds }: { seconds: number }) {
  const days = Math.floor(seconds / 86400);
  const parts = [Math.floor(seconds % 86400 / 3600), Math.floor(seconds % 3600 / 60), seconds % 60];
  return (
    <View accessibilityLabel={`Kết thúc sau ${days ? `${days} ngày ` : ""}${parts.join(":")}`}
      className="flex-row items-center gap-1">
      {days ? <Text className="font-vietnam text-label-sm text-on-primary">{days} ngày</Text> : null}
      {parts.map((value, index) => (
        <View key={index} className="min-w-6 items-center rounded bg-photo-scrim/60 px-1 py-0.5">
          <Text className="font-vietnam text-label-sm text-on-photo" style={{ fontVariant: ["tabular-nums"] }}>
            {String(value).padStart(2, "0")}
          </Text>
        </View>
      ))}
    </View>
  );
}
