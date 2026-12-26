import {
Input
} from "@/components/common";
import { SheetTextInput } from "@/components/forms/Input/SheetTextInput";
import type { useAddressFormState } from "@/features/cart/hooks/use-address-form-state";
import { AddressTextField } from "@/features/cart/schemas/address-form.schema";
import { Controller } from "react-hook-form";
import {
type TextInputProps
} from "react-native";
export function createRenderField(context: Pick<ReturnType<typeof useAddressFormState>, "t" | "control" | "clearErrors">) {
  const { t, control, clearErrors } = context;
  return function renderField(
    name: AddressTextField,
    label: string,
    props: TextInputProps = {},
  ) {
    return (
      <Controller
        control={control}
        name={name}
        render={({ field, fieldState }) => (
          <Input
            {...props}
            inputComponent={SheetTextInput}
            inputClassName="bg-surface-soft"
            label={label}
            required={name !== "note"}
            error={
              fieldState.error?.message
                ? t(fieldState.error.message)
                : undefined
            }
            onBlur={field.onBlur}
            onChangeText={(value) => {
              if(fieldState.error) clearErrors(name);
              field.onChange(value);
            }}
            value={field.value}
          />
        )}
      />
    );
  };
}
