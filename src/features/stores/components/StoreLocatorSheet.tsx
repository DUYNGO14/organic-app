import { AppSheet } from "@/components/common/BottomSheet";
import { StoreLocatorResults } from "@/features/stores/components/StoreLocatorResults";
import { useStoreLocator } from "@/features/stores/hooks/use-store-locator";
import { snapPoints } from "@/features/stores/utils/store-locator-options";
import { MapPin,Store as StoreIcon } from "lucide-react-native";
import { View } from "react-native";
export function StoreLocatorSheet({
  savedAddresses,
  onClose,
}: {
  savedAddresses: readonly { id: string; label: string }[];
  onClose: () => void;
}) {
  const model = useStoreLocator({ savedAddresses, onClose });
  const { choosingOrigin, t, colors, returnToStores } = model;
  return (
    <AppSheet
      snapPoints={snapPoints}
      header={{
        title: choosingOrigin ? t("stores.chooseOrigin") : t("stores.title"),
        icon: (
          <View className="h-10 w-10 items-center justify-center rounded-md bg-surface-container">
            {choosingOrigin ? <MapPin color={colors.primary} size={20} /> : <StoreIcon color={colors.primary} size={20} />}
          </View>
        ),
      }}
      backdropLabel={t("common.close")}
      onBack={choosingOrigin ? returnToStores : undefined}
      onDismiss={onClose}
    >
      <StoreLocatorResults model={model} />
    </AppSheet>
  );
}
