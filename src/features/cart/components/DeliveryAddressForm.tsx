import {
PrimaryBtn
} from "@/components/common";
import { SheetFooter } from "@/components/common/BottomSheet";
import {
AddressDivisionPicker
} from "@/features/cart/components/AddressDivisionPicker";
import { AddressFormFields } from "@/features/cart/components/AddressFormFields";
import { useDeliveryAddressForm } from "@/features/cart/hooks/use-delivery-address-form";
import type { DeliveryAddress } from "@/features/cart/store/cart.store";
import {
CheckCircle2
} from "lucide-react-native";
import {
ScrollView,
Text
} from "react-native";
export function DeliveryAddressForm({
  address,
  isDefault,
  onSave,
}: {
  address: DeliveryAddress | null;
  isDefault: boolean;
  onSave: (address: DeliveryAddress, makeDefault: boolean) => void;
}) {
  const model = useDeliveryAddressForm({ address, isDefault, onSave });
  const { t, colors, locating, province, district, ward, firstError, locationRequest, submit, pickerLevel, divisionMode, selectDivision, setPickerLevel } = model;
  return (
    <>
      <ScrollView
        style={{ flex: 1, minHeight: 0 }}
        keyboardDismissMode="none"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16 }}
      >
        <AddressFormFields model={model} />
      </ScrollView>
      <SheetFooter guardGesture>
        {firstError ? (
          <Text
            accessibilityRole="alert"
            className="font-vietnam text-body-sm text-danger"
          >
            {t(firstError)}
          </Text>
        ) : null}
        <PrimaryBtn
          fullWidth
          title={t("cart.saveAddress")}
          disabled={locating}
          leadingIcon={<CheckCircle2 color={colors.onPrimary} size={20} />}
          onPress={() => {
            if(!locationRequest.current) void submit();
          }}
        />
      </SheetFooter>
      {pickerLevel ? (
        <AddressDivisionPicker
          level={pickerLevel}
          initialMode={divisionMode}
          province={province}
          district={district}
          value={{ province, district, ward }[pickerLevel]}
          onSelect={(name, mode) => selectDivision(pickerLevel, name, mode)}
          onClose={() => setPickerLevel(null)}
        />
      ) : null}
    </>
  );
}
