import {
PrimaryBtn
} from "@/components/common";
import { AddressFormSection } from "@/features/cart/components/AddressFormSection";
import { useDeliveryAddressForm } from "@/features/cart/hooks/use-delivery-address-form";
import {
LocateFixed,
MapPin
} from "lucide-react-native";
import {
Linking,
Platform,
Text,
View
} from "react-native";
import { NativeViewGestureHandler } from "react-native-gesture-handler";

export function AddressLocationSection({ model }: { model: ReturnType<typeof useDeliveryAddressForm> }) {
  const { t, colors, locating, locateAddress, locationMessage, showLocationSettings, setLocationMessage, coordinates, openMap, renderDivision, province, district, ward, renderField } = model;
  return (<AddressFormSection
    title={t("cart.produceDeliveryAddress")}
    icon={<MapPin color={colors.primary} size={20} />}
  >
    {Platform.OS !== "web" ? (
      <NativeViewGestureHandler disallowInterruption>
        <View className="gap-2 rounded bg-primary/10 p-3">
          <Text className="font-vietnam text-body-sm text-muted">
            {t("permissions.deliveryLocationDescription")}
          </Text>
          <PrimaryBtn
            variant="secondary"
            title={
              locating
                ? t("cart.gettingYourLocation")
                : t("cart.useCurrentLocation")
            }
            disabled={locating}
            leadingIcon={
              <LocateFixed color={colors.primary} size={19} />
            }
            onPress={() => void locateAddress()}
          />
          {locationMessage ? (
            <Text
              accessibilityLiveRegion="polite"
              className="font-vietnam text-body-sm text-muted"
            >
              {locationMessage}
            </Text>
          ) : null}
          {showLocationSettings ? (
            <PrimaryBtn
              variant="ghost"
              title={t("cart.openAppSettings")}
              onPress={() =>
                void Linking.openSettings().catch(() => {
                  setLocationMessage(
                    t("cart.couldNotOpenAppSettingsOn"),
                  );
                })
              }
            />
          ) : null}
          {coordinates ? (
            <PrimaryBtn
              variant="ghost"
              title={t("cart.viewLocationOnMap")}
              onPress={openMap}
            />
          ) : null}
        </View>
      </NativeViewGestureHandler>
    ) : null}
    {renderDivision("province", province)}
    {renderDivision("district", district)}
    {renderDivision("ward", ward)}
    {renderField("address", t("cart.streetBuildingAndHouseNumber"), {
      placeholder: t("cart.enterTheFullStreetAddress"),
      autoComplete: "street-address",
      editable: !locating,
      multiline: true,
      textAlignVertical: "top",
    })}
  </AddressFormSection>);
}
