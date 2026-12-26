import { createRenderDivision } from "@/features/cart/components/address-form/render-division";
import { createRenderField } from "@/features/cart/components/address-form/render-field";
import { useAddressFormState } from "@/features/cart/hooks/use-address-form-state";
import type { DeliveryAddress } from "@/features/cart/store/cart.store";
import { createLocateAddress } from "@/features/cart/utils/address-form/locate-address";
import { createOpenMap } from "@/features/cart/utils/address-form/open-map";
import { createSelectDivision } from "@/features/cart/utils/address-form/select-division";
export function useDeliveryAddressForm({
  address,
  isDefault,
  onSave,
}: {
  address: DeliveryAddress | null;
  isDefault: boolean;
  onSave: (address: DeliveryAddress, makeDefault: boolean) => void;
}) {
  const state = useAddressFormState({ address, isDefault, onSave });
  const { t, colors, control, getValues, setValue, handleSubmit, setError, clearErrors, errors, locating, setLocating, coordinates, setCoordinates, locationMessage, setLocationMessage, showLocationSettings, setShowLocationSettings, locationRequest, pickerLevel, setPickerLevel, province, district, ward, divisionMode, firstError, submit } = state;
  const selectDivision = createSelectDivision({ setValue, clearErrors, province, district, ward, divisionMode });
  const renderDivision = createRenderDivision({ t, colors, errors, locating, setPickerLevel, province, district, ward, divisionMode });
  const renderField = createRenderField({ t, control, clearErrors });
  const locateAddress = createLocateAddress({ address, t, getValues, setValue, clearErrors, setLocating, setCoordinates, setLocationMessage, setShowLocationSettings, locationRequest, province, district, ward, divisionMode });
  const openMap = createOpenMap({ t, coordinates, setLocationMessage });
  return { address, isDefault, onSave, t, colors, control, getValues, setValue, handleSubmit, setError, clearErrors, errors, locating, setLocating, coordinates, setCoordinates, locationMessage, setLocationMessage, showLocationSettings, setShowLocationSettings, locationRequest, pickerLevel, setPickerLevel, province, district, ward, divisionMode, firstError, submit, selectDivision, renderDivision, renderField, locateAddress, openMap };
}
