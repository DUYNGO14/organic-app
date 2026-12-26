import {
Checkbox
} from "@/components/common";
import { AddressFormSection } from "@/features/cart/components/AddressFormSection";
import { addressLabels,quickNotes } from "@/features/cart/constants/address-form-options";
import { useDeliveryAddressForm } from "@/features/cart/hooks/use-delivery-address-form";
import { cn } from "@/lib/cn";
import {
Tag
} from "lucide-react-native";
import { Controller } from "react-hook-form";
import {
Pressable,
Text,
View
} from "react-native";
import { NativeViewGestureHandler } from "react-native-gesture-handler";

export function AddressPreferencesSection({ model }: { model: ReturnType<typeof useDeliveryAddressForm> }) {
  const { t, colors, control, renderField, getValues, setValue, isDefault } = model;
  return (<AddressFormSection
    title={t("cart.addressPreferencesAndLabels")}
    icon={<Tag color={colors.primary} size={20} />}
  >
    <Controller
      control={control}
      name="label"
      render={({ field }) => (
        <View className="flex-row flex-wrap gap-2">
          {addressLabels.map(({ value, title, Icon }) => {
            const checked = field.value === value;
            return (
              <NativeViewGestureHandler
                key={value}
                disallowInterruption
              >
                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ checked }}
                  className={cn(
                    "min-h-12 flex-1 flex-row items-center justify-center gap-2 rounded-full px-3 py-2",
                    checked ? "bg-primary" : "bg-surface-container",
                  )}
                  onPress={() => field.onChange(value)}
                >
                  <Icon
                    color={checked ? colors.onPrimary : colors.primary}
                    size={18}
                  />
                  <Text
                    className={cn(
                      "font-vietnam text-label-md",
                      checked ? "text-on-primary" : "text-ink",
                    )}
                  >
                    {t(title)}
                  </Text>
                </Pressable>
              </NativeViewGestureHandler>
            );
          })}
        </View>
      )}
    />
    {renderField("note", t("cart.deliveryNotes"), {
      placeholder: t("cart.forExampleLeaveWithReceptionOn"),
      maxLength: 240,
      multiline: true,
    })}
    <View className="flex-row flex-wrap gap-2">
      {quickNotes
        .map((key) => t(key))
        .map((note) => (
          <NativeViewGestureHandler key={note} disallowInterruption>
            <Pressable
              accessibilityRole="button"
              className="min-h-12 justify-center rounded-full bg-surface-container px-3"
              onPress={() => {
                const parts = getValues("note")
                  .split(" · ")
                  .map((part) => part.trim())
                  .filter(Boolean);
                if(!parts.includes(note))
                  setValue(
                    "note",
                    [...parts, note].join(" · ").slice(0, 240),
                  );
              }}
            >
              <Text className="font-vietnam text-label-md text-primary">
                {note}
              </Text>
            </Pressable>
          </NativeViewGestureHandler>
        ))}
    </View>
    <Controller
      control={control}
      name="makeDefault"
      render={({ field }) => (
        <NativeViewGestureHandler disallowInterruption>
          <View>
            <Checkbox
              checked={field.value}
              disabled={isDefault}
              label={
                isDefault
                  ? t("cart.defaultAddress")
                  : t("cart.setAsDefaultAddress")
              }
              onCheckedChange={field.onChange}
            />
          </View>
        </NativeViewGestureHandler>
      )}
    />
  </AddressFormSection>);
}
