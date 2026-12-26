import type { FulfillmentMethod } from "@/features/cart/store/cart.store";
import { demoStores } from "@/fixtures/stores/stores.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { cn } from "@/lib/cn";
import { MapPin, Store, Truck } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

function FulfillmentOption({
  title,
  description,
  detail,
  icon: Icon,
  selected,
  onPress,
}: {
  title: string;
  description?: string;
  detail?: string;
  icon: typeof Truck;
  selected: boolean;
  onPress: () => void;
}) {
  const colors = useAppColors();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      className={cn(
        "min-h-12 flex-row items-center gap-3 rounded border px-3 py-2 active:bg-surface-container",
        selected ? "border-primary bg-primary/10" : "border-border bg-surface-soft",
      )}
      onPress={onPress}
    >
      <Icon color={selected ? colors.primary : colors.muted} size={20} />
      <View className="min-w-0 flex-1">
        <Text className="font-vietnam text-body-emphasis text-ink">{title}</Text>
        {description ? <Text className="font-vietnam text-body-sm text-muted">{description}</Text> : null}
        {detail ? <Text className="font-vietnam text-body-sm tabular-nums text-muted">{detail}</Text> : null}
      </View>
      <View className={cn(
        "h-5 w-5 items-center justify-center rounded-full border",
        selected ? "border-primary" : "border-border-strong",
      )}>
        {selected ? <View className="h-2.5 w-2.5 rounded-full bg-primary" /> : null}
      </View>
    </Pressable>
  );
}

export function CheckoutFulfillment({
  method,
  onMethodChange,
  pickupStoreId,
  onPickupStoreChange,
}: {
  method: FulfillmentMethod;
  onMethodChange: (method: FulfillmentMethod) => void;
  pickupStoreId: string | null;
  onPickupStoreChange: (id: string) => void;
}) {
  const { t } = useTranslation();
  return (
    <View className="gap-3">
      <View className="gap-3 rounded-lg border border-card-border bg-surface p-4" accessibilityRole="radiogroup">
        <Text accessibilityRole="header" className="font-vietnam text-title-md text-ink">
          {t("cart.fulfillmentMethod")}
        </Text>
        <FulfillmentOption
          title={t("cart.deliverToAddress")}
          icon={Truck}
          selected={method === "delivery"}
          onPress={() => onMethodChange("delivery")}
        />
        <FulfillmentOption
          title={t("cart.pickUpAtStore")}
          icon={Store}
          selected={method === "pickup"}
          onPress={() => onMethodChange("pickup")}
        />
      </View>
      {method === "pickup" ? (
        <View className="gap-3 rounded-lg border border-card-border bg-surface p-4" accessibilityRole="radiogroup">
          <View className="gap-1">
            <Text accessibilityRole="header" className="font-vietnam text-title-md text-ink">
              {t("cart.choosePickupStore")}
            </Text>
            <Text className="font-vietnam text-body-sm text-muted">{t("stores.demoData")}</Text>
          </View>
          {demoStores.map((store) => (
            <FulfillmentOption
              key={store.id}
              title={store.name}
              description={store.address}
              detail={t("stores.hours", { hours: store.hours })}
              icon={MapPin}
              selected={pickupStoreId === store.id}
              onPress={() => onPickupStoreChange(store.id)}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}
