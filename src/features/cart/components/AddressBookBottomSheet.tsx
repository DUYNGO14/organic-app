import { PrimaryBtn } from "@/components/common";
import {
AppSheet,
SheetFooter,
type AppSheetHandle,
} from "@/components/common/BottomSheet";
import { AddressEntry } from "@/features/cart/components/AddressEntry";
import { DeliveryAddressForm } from "@/features/cart/components/DeliveryAddressForm";
import {
formatDeliveryAddress,
selectDeliveryAddress,
useCartStore,
type DeliveryAddress,
type SavedDeliveryAddress,
} from "@/features/cart/store/cart.store";
import { useAppColors } from "@/hooks/use-app-colors";
import { useBottomSheetScrollableCreator } from "@gorhom/bottom-sheet";
import { FlashList } from "@shopify/flash-list";
import {
CheckCircle2,
MapPin,
MapPinPlus,
Plus
} from "lucide-react-native";
import { useRef,useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert,Platform,Text,View } from "react-native";
import { NativeViewGestureHandler } from "react-native-gesture-handler";
export function AddressBookBottomSheet({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const sheetRef = useRef<AppSheetHandle>(null);
  const colors = useAppColors();
  const addresses = useCartStore((state) => state.addresses);
  const activeAddress = useCartStore(selectDeliveryAddress);
  const defaultAddressId = useCartStore((state) => state.defaultAddressId);
  const saveAddress = useCartStore((state) => state.saveAddress);
  const selectAddress = useCartStore((state) => state.selectAddress);
  const setDefaultAddress = useCartStore((state) => state.setDefaultAddress);
  const removeAddress = useCartStore((state) => state.removeAddress);
  const [draftId, setDraftId] = useState(activeAddress?.id);
  const [editor, setEditor] = useState<{
    address: SavedDeliveryAddress | null;
  } | null>(null);
  const selectedId = addresses.some((address) => address.id === draftId)
    ? draftId
    : activeAddress?.id;
  const renderScrollComponent = useBottomSheetScrollableCreator();

  function handleSave(nextAddress: DeliveryAddress, makeDefault: boolean) {
    setDraftId(saveAddress(nextAddress, makeDefault, editor?.address?.id));
    setEditor(null);
  }

  function handleDelete(address: SavedDeliveryAddress) {
    Alert.alert(t("cart.deleteThisAddress"), formatDeliveryAddress(address), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("cart.delete"),
        style: "destructive",
        onPress: () => removeAddress(address.id),
      },
    ]);
  }

  return (
    <AppSheet
      ref={sheetRef}
      mode="inline"
      header={{
        title: editor
          ? editor.address
            ? t("cart.editDeliveryAddress")
            : t("cart.addANewDeliveryAddress")
          : t("cart.deliveryAddressBook"),
        subtitle: editor
          ? undefined
          : t("cart.savedAddresses", { count: addresses.length }),
        icon: (
          <View className="h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            {editor ? (
              <MapPinPlus color={colors.primary} size={21} />
            ) : (
              <MapPin color={colors.primary} size={21} />
            )}
          </View>
        ),
      }}
      enableContentPanningGesture={!editor}
      // On Android, adjustResize already resizes the sheet's container for the keyboard.
      keyboardBehavior={Platform.OS === "android" ? "interactive" : undefined}
      onBack={editor ? () => setEditor(null) : undefined}
      onDismiss={onClose}
    >
      {editor ? (
        <DeliveryAddressForm
          address={editor.address}
          isDefault={
            !defaultAddressId || editor.address?.id === defaultAddressId
          }
          onSave={handleSave}
        />
      ) : (
        <>
          <FlashList
            contentContainerStyle={{ padding: 16 }}
            data={addresses}
            keyExtractor={(address) => address.id}
            renderScrollComponent={renderScrollComponent}
            renderItem={({ item }) => (
              <AddressEntry
                address={item}
                selected={selectedId === item.id}
                isDefault={defaultAddressId === item.id}
                onSelect={() => setDraftId(item.id)}
                onEdit={() => setEditor({ address: item })}
                onDelete={() => handleDelete(item)}
                onSetDefault={() => setDefaultAddress(item.id)}
              />
            )}
            // ListHeaderComponent={(
            //   <View className="mb-3 flex-row items-center gap-3 rounded-lg bg-primary/10 px-4 py-3">
            //     <Snowflake color={colors.primary} size={23} />
            //     <View className="flex-1">
            //       <Text className="font-vietnam text-body-emphasis text-primary">Vận chuyển lạnh 6–8°C</Text>
            //       <Text className="font-vietnam text-body-sm text-muted">Giữ nông sản tươi trong quá trình giao hàng.</Text>
            //     </View>
            //   </View>
            // )}
            ListEmptyComponent={
              <View className="items-center rounded-lg border border-card-border px-4 py-6">
                <Text className="font-vietnam text-body-emphasis text-ink">
                  {t("cart.noDeliveryAddressesYet")}
                </Text>
              </View>
            }
            ListFooterComponent={
              <NativeViewGestureHandler disallowInterruption>
                <View className="mt-3">
                  <PrimaryBtn
                    fullWidth
                    variant="secondary"
                    title={t("cart.addANewDeliveryAddress")}
                    leadingIcon={<Plus color={colors.primary} size={19} />}
                    onPress={() => setEditor({ address: null })}
                  />
                </View>
              </NativeViewGestureHandler>
            }
          />
          <SheetFooter guardGesture>
            <PrimaryBtn
              fullWidth
              title={t("cart.confirmDeliveryAddress")}
              leadingIcon={<CheckCircle2 color={colors.onPrimary} size={20} />}
              disabled={!selectedId}
              onPress={() => {
                if(!selectedId) return;
                selectAddress(selectedId);
                sheetRef.current?.dismiss();
              }}
            />
          </SheetFooter>
        </>
      )}
    </AppSheet>
  );
}
