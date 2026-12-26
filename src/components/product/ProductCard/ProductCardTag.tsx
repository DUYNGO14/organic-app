import { cn } from "@/lib/cn";
import { Text, View } from "react-native";

export function ProductCardTag({ label, tone = "brand" }: {
  label: string; tone?: "brand" | "discount" | "muted";
}) {
  return (
    <View className={cn("max-w-full rounded px-1.5 py-0.5",
      tone === "discount" ? "bg-secondary-container" : tone === "muted" ? "bg-surface-container-high" : "bg-primary-container")}>
      <Text numberOfLines={1} className={tone === "discount" ? "font-vietnam text-card-badge text-on-secondary-container"
        : tone === "muted" ? "font-vietnam text-card-badge text-ink" : "font-vietnam text-card-badge text-on-primary-container"}>
        {label}
      </Text>
    </View>
  );
}
