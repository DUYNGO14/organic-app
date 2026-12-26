import {
type PropsWithChildren,
type ReactNode
} from "react";
import {
Text,
View
} from "react-native";

export function AddressFormSection({
  title,
  icon,
  children,
}: PropsWithChildren<{ title: string; icon: ReactNode }>) {
  return (
    <View className="gap-4 rounded-lg border border-card-border bg-surface p-4">
      <View className="flex-row items-center gap-2">
        {icon}
        <Text
          accessibilityRole="header"
          className="flex-1 font-vietnam text-body-emphasis text-ink"
        >
          {title}
        </Text>
      </View>
      {children}
    </View>
  );
}
