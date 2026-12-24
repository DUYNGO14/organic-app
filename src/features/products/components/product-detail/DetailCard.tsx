import type { PropsWithChildren } from "react";
import { View } from "react-native";

type DetailCardProps = PropsWithChildren<{ className?: string }>;

export function DetailCard({ children, className = "" }: DetailCardProps) {
  return (
    <View className={`rounded-lg border border-card-border bg-surface p-3 ${className}`}>
      {children}
    </View>
  );
}
