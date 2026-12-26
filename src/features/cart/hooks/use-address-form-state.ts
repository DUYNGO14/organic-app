import type {
DivisionLevel
} from "@/features/cart/api/address-divisions";
import { AddressFormValues,addressSchema } from "@/features/cart/schemas/address-form.schema";
import type { DeliveryAddress } from "@/features/cart/store/cart.store";
import { useAppColors } from "@/hooks/use-app-colors";
import * as Location from "expo-location";
import {
useEffect,
useRef,
useState
} from "react";
import { useForm,useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
Keyboard
} from "react-native";
export function useAddressFormState({
  address,
  isDefault,
  onSave,
}: {
  address: DeliveryAddress | null;
  isDefault: boolean;
  onSave: (address: DeliveryAddress, makeDefault: boolean) => void;
}) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const { control, getValues, setValue, clearErrors, handleSubmit, setError, formState: { errors } } = useForm<AddressFormValues>({
    defaultValues: {
      name: address?.name ?? "",
      phone: address?.phone ?? "",
      address: address?.address ?? "",
      province: address?.province ?? "",
      district: address?.district ?? "",
      divisionMode:
        address?.divisionMode ?? (address?.district ? "legacy" : "current"),
      ward: address?.ward ?? "",
      label: address?.label ?? "home",
      note: address?.note ?? "",
      makeDefault: isDefault,
    },
  });
  const [locating, setLocating] = useState(false);
  const [coordinates, setCoordinates] =
    useState<Location.LocationObjectCoords | null>(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [showLocationSettings, setShowLocationSettings] = useState(false);
  const locationRequest = useRef<AbortController | null>(null);
  const [pickerLevel, setPickerLevel] = useState<DivisionLevel | null>(null);
  const [province, district, ward, divisionMode] = useWatch({
    control,
    name: ["province", "district", "ward", "divisionMode"],
  });
  const firstError = Object.values(errors)[0]?.message;
  useEffect(
    () => () => {
      locationRequest.current?.abort();
    },
    [],
  );
  const submit = handleSubmit((values) => {
    const result = addressSchema.safeParse(values);
    if(!result.success) {
      result.error.issues.forEach(({ path, message }) => {
        setError(path[0] as keyof AddressFormValues, { message });
      });
      return;
    }
    const { makeDefault, ...address } = result.data;
    Keyboard.dismiss();
    onSave(address, makeDefault);
  });
  return { address, isDefault, onSave, t, colors, control, getValues, setValue, handleSubmit, setError, clearErrors, errors, locating, setLocating, coordinates, setCoordinates, locationMessage, setLocationMessage, showLocationSettings, setShowLocationSettings, locationRequest, pickerLevel, setPickerLevel, province, district, ward, divisionMode, firstError, submit };
}
