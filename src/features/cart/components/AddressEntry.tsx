import {
formatDeliveryAddress,
type SavedDeliveryAddress
} from "@/features/cart/store/cart.store";
import { useAppColors } from "@/hooks/use-app-colors";
import { cn } from "@/lib/cn";
import {
Building2,
Check,
House,
MapPin
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable,Text,View } from "react-native";
import { NativeViewGestureHandler } from "react-native-gesture-handler";

export type AddressEntryProps = {
  address: SavedDeliveryAddress;
  selected: boolean;
  isDefault: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onSetDefault: () => void;
  onDelete: () => void;
};

export function AddressEntry({
  address,
  selected,
  isDefault,
  onSelect,
  onEdit,
  onSetDefault,
  onDelete,
}: AddressEntryProps) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const LabelIcon = address.label === "office" ? Building2 : House;

  return (
    <View
      className={cn(
        "mb-3 rounded-lg border bg-surface px-3 pb-2",
        selected ? "border-primary" : "border-card-border",
      )}
    >
      <NativeViewGestureHandler disallowInterruption>
        <Pressable
          accessibilityRole="radio"
          accessibilityState={{ checked: selected }}
          className="min-h-12 gap-2 py-3"
          onPress={onSelect}
        >
          <View className="flex-row items-start gap-2">
            <View className="min-w-0 flex-1 flex-row flex-wrap items-center gap-x-2 gap-y-1">
              <Text className="font-vietnam text-body-emphasis text-ink">
                {address.name}
              </Text>
              <Text className="font-vietnam text-body-sm tabular-nums text-muted">
                +84 {address.phone}
              </Text>
              {isDefault ? (
                <View className="rounded-full bg-primary px-2 py-1">
                  <Text className="font-vietnam text-label-sm text-on-primary">
                    {t("cart.default")}
                  </Text>
                </View>
              ) : null}
            </View>
            <View
              className={cn(
                "h-6 w-6 items-center justify-center rounded-full border",
                selected ? "border-primary bg-primary" : "border-border-strong",
              )}
            >
              {selected ? <Check color={colors.onPrimary} size={15} /> : null}
            </View>
          </View>
          {address.label ? (
            <View className="flex-row items-center gap-1 self-start rounded-full bg-surface-container px-2 py-1">
              <LabelIcon color={colors.primary} size={14} />
              <Text className="font-vietnam text-label-sm text-ink">
                {address.label === "office" ? t("cart.office") : t("cart.home")}
              </Text>
            </View>
          ) : null}
          <View className="flex-row items-start gap-2">
            <MapPin color={colors.primary} size={16} />
            <Text className="flex-1 font-vietnam text-body-sm text-ink">
              {formatDeliveryAddress(address)}
            </Text>
          </View>
          {address.note ? (
            <Text className="rounded bg-surface-soft p-2 font-vietnam text-body-sm text-muted">
              {address.note}
            </Text>
          ) : null}
        </Pressable>
      </NativeViewGestureHandler>
      <NativeViewGestureHandler disallowInterruption>
        <View className="flex-row flex-wrap items-center justify-end gap-x-3 border-t border-border pt-1">
          {!isDefault ? (
            <Pressable
              className="mr-auto min-h-12 justify-center"
              accessibilityRole="button"
              onPress={onSetDefault}
            >
              <Text className="font-vietnam text-label-md text-primary">
                {t("cart.setAsDefault")}
              </Text>
            </Pressable>
          ) : null}
          <Pressable
            className="min-h-12 min-w-12 items-center justify-center"
            accessibilityRole="button"
            onPress={onEdit}
          >
            <Text className="font-vietnam text-label-md text-primary">
              {t("cart.edit")}
            </Text>
          </Pressable>
          <Pressable
            className="min-h-12 min-w-12 items-center justify-center"
            accessibilityRole="button"
            onPress={onDelete}
          >
            <Text className="font-vietnam text-label-md text-danger">
              {t("cart.delete")}
            </Text>
          </Pressable>
        </View>
      </NativeViewGestureHandler>
    </View>
  );
}
