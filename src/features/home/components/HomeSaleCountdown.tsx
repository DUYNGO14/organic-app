import { Text, View } from "react-native";

export function HomeSaleCountdown({ seconds }: { seconds: number }) {
  const days = Math.floor(seconds / 86400);
  const parts = [Math.floor(seconds % 86400 / 3600), Math.floor(seconds % 3600 / 60), seconds % 60];
  return (
    <View accessibilityLabel={`Kết thúc sau ${days ? `${days} ngày ` : ""}${parts.join(":")}`} className="flex-row items-center gap-0.5">
      {days > 0 ? <Text className="mr-0.5 font-vietnam text-card-badge text-primary">{days}n</Text> : null}
      {parts.map((value, index) => <View key={index} className="rounded bg-primary px-1 py-0.5">
        <Text className="font-vietnam text-card-badge text-on-primary" style={{ fontVariant: ["tabular-nums"] }}>{String(value).padStart(2, "0")}</Text>
      </View>)}
    </View>
  );
}
