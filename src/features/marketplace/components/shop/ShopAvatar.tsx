import { Leaf, Store } from "lucide-react-native";
import { View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";

export function ShopAvatar({ organic }: { organic: boolean }) {
  const colors = useAppColors();
  const Icon = organic ? Leaf : Store;
  return <View className="h-10 w-10 items-center justify-center rounded-full border border-card-border bg-secondary-container">
    <Icon size={23} color={colors.primary} />
  </View>;
}
