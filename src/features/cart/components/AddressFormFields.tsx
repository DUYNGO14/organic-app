import {
PhoneInput
} from "@/components/common";
import { SheetTextInput } from "@/components/forms/Input/SheetTextInput";
import { AddressFormSection } from "@/features/cart/components/AddressFormSection";
import { AddressLocationSection } from "@/features/cart/components/AddressLocationSection";
import { AddressPreferencesSection } from "@/features/cart/components/AddressPreferencesSection";
import { useDeliveryAddressForm } from "@/features/cart/hooks/use-delivery-address-form";
import {
UserRound
} from "lucide-react-native";
import { Controller } from "react-hook-form";
import {
View
} from "react-native";

export function AddressFormFields({ model }: { model: ReturnType<typeof useDeliveryAddressForm> }) {
  const { t, colors, renderField, control, clearErrors } = model;
  return (<View className="gap-4">
    <AddressFormSection
      title={t("cart.recipientDetails")}
      icon={<UserRound color={colors.primary} size={20} />}
    >
      {renderField("name", t("auth.fullName"), {
        autoComplete: "name",
        placeholder: t("cart.recipientName"),
      })}
      <Controller
        control={control}
        name="phone"
        render={({ field, fieldState }) => (
          <PhoneInput
            required
            inputComponent={SheetTextInput}
            label={t("common.phoneNumber")}
            error={
              fieldState.error?.message
                ? t(fieldState.error.message)
                : undefined
            }
            onBlur={field.onBlur}
            onChangeText={(value) => {
              clearErrors("phone");
              field.onChange(value);
            }}
            value={field.value}
          />
        )}
      />
    </AddressFormSection>

    <AddressLocationSection model={model} />

    <AddressPreferencesSection model={model} />
  </View>);
}
