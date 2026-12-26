import { geoapifyApi } from "@/features/cart/api/geoapify.api";
import { resolveLocationAddress } from "@/features/cart/api/location-address";
import type { useAddressFormState } from "@/features/cart/hooks/use-address-form-state";
import { waitForTimeoutOrAbort } from "@/features/cart/utils/address-form/wait-for-timeout-or-abort";
import * as Location from "expo-location";
import {
Keyboard
} from "react-native";
export function createLocateAddress(context: Pick<ReturnType<typeof useAddressFormState>, "address" | "t" | "getValues" | "setValue" | "clearErrors" | "setLocating" | "setCoordinates" | "setLocationMessage" | "setShowLocationSettings" | "locationRequest" | "province" | "district" | "ward" | "divisionMode">) {
  const { t, getValues, setValue, clearErrors, setLocating, setCoordinates, setLocationMessage, setShowLocationSettings, locationRequest } = context;
  return async function locateAddress() {
    if(locationRequest.current) return;
    const request = new AbortController();
    const { signal } = request;
    locationRequest.current = request;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    Keyboard.dismiss();
    setLocating(true);
    setLocationMessage("");
    setShowLocationSettings(false);
    try {
      const currentPermission = await Location.getForegroundPermissionsAsync();
      if(signal.aborted) return;
      const { granted, canAskAgain } =
        !currentPermission.granted && currentPermission.canAskAgain
          ? await Location.requestForegroundPermissionsAsync()
          : currentPermission;
      if(signal.aborted) return;
      if(!granted) {
        setShowLocationSettings(!canAskAgain);
        setLocationMessage(
          canAskAgain
            ? t("cart.allowLocationAccessToFillIn")
            : t("cart.enableLocationAccessForThisApp"),
        );
        return;
      }
      setCoordinates(null);
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if(signal.aborted) return;
      if(!servicesEnabled) {
        setLocationMessage(t("cart.turnOnLocationServicesAndTry"));
        return;
      }
      timeout = setTimeout(() => {
        request.abort();
        locationRequest.current = null;
        setLocating(false);
        setLocationMessage(t("cart.findingYourAddressTookTooLong"));
      }, 35_000);
      signal.addEventListener("abort", () => clearTimeout(timeout), {
        once: true,
      });

      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      if(signal.aborted) return;
      setCoordinates(coords);
      clearTimeout(timeout);
      let place: Location.LocationGeocodedAddress | null = null;
      try {
        const nativeResult = Location.reverseGeocodeAsync(coords).then(
          ([first]) => first ?? null,
        );
        const timeoutController = new AbortController();
        const stopTimeoutOnCancel = () => timeoutController.abort();
        signal.addEventListener("abort", stopTimeoutOnCancel, { once: true });
        try {
          const nativeTimeout = waitForTimeoutOrAbort(
            3_000,
            timeoutController.signal,
          ).then(() => null);
          place = await Promise.race([nativeResult, nativeTimeout]);
        } finally {
          signal.removeEventListener("abort", stopTimeoutOnCancel);
          timeoutController.abort();
        }
      } catch {
        // Continue with the Geoapify fallback.
      }
      if(signal.aborted) return;
      if(!place) {
        try {
          place = await geoapifyApi.reverse(coords, signal);
        } catch {
          // The missing address is reported below.
        }
      }
      if(signal.aborted) return;
      if(!place) {
        setLocationMessage(t("cart.weFoundYourLocationButCouldn"));
        return;
      }
      const preferredMode = getValues("divisionMode");
      const fields =
        place ? await resolveLocationAddress(place, preferredMode, signal) : null;
      if(signal.aborted) return;
      if(
        !fields ||
        (!fields.province &&
          !fields.district &&
          !fields.ward &&
          !fields.address)
      ) {
        setLocationMessage(t("cart.weFoundYourLocationButCouldn"));
        return;
      }
      const addressFields = [
        "divisionMode",
        "province",
        "district",
        "ward",
        "address",
      ] as const;
      for(const field of addressFields) {
        setValue(field, fields[field], { shouldDirty: true });
      }
      clearErrors([...addressFields]);
      const hasFullAddress =
        fields.ward &&
        fields.address.length >= 5 &&
        (fields.divisionMode === "current" || fields.district);
      setLocationMessage(
        hasFullAddress
          ? t("cart.weFilledInTheAddressFrom")
          : t("cart.weFilledInPartOfThe"),
      );
    } catch {
      if(!signal.aborted) {
        setLocationMessage(t("cart.couldNotFindAnAddressFrom"));
      }
    } finally {
      clearTimeout(timeout);
      if(locationRequest.current === request && !signal.aborted) {
        locationRequest.current = null;
        setLocating(false);
      }
    }
  };
}
