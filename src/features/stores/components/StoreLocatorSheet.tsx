import { IconButton, Input, PrimaryBtn, SearchInput } from "@/components/common";
import { AppSheet } from "@/components/common/BottomSheet";
import { SheetTextInput } from "@/components/common/Input/SheetTextInput";
import { useAppColors } from "@/hooks/use-app-colors";
import { cn } from "@/lib/cn";
import { useBottomSheetScrollableCreator } from "@gorhom/bottom-sheet";
import { FlashList } from "@shopify/flash-list";
import * as Linking from "expo-linking";
import { ChevronRight, LocateFixed, MapPin, Store as StoreIcon, X } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Keyboard, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { demoStores, type Coordinates } from "../api/fixtures/stores.data";
import { resolveStoreLocation, type LocationResult, type LocationSource } from "../api/store-location";
import { findStores, getStoreMapsUrl, storeRadii, type StoreRadius } from "../store-search";
import { StoreCard } from "./StoreCard";

const snapPoints = ["85%"];
const defaultRadius = 5;
const maintainVisibleContentPosition = { disabled: true };

type SearchOrigin = { coordinates: Coordinates; label: string };
type LocationIssue = Extract<LocationResult, { issue: string }>["issue"];

export function StoreLocatorSheet({
  savedAddresses,
  onClose,
}: {
  savedAddresses: readonly { id: string; label: string }[];
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const { bottom } = useSafeAreaInsets();
  const renderScrollComponent = useBottomSheetScrollableCreator();
  const [query, setQuery] = useState("");
  const [origin, setOrigin] = useState<SearchOrigin | null>(null);
  const [radius, setRadius] = useState<StoreRadius>(defaultRadius);
  const [choosingOrigin, setChoosingOrigin] = useState(false);
  const [address, setAddress] = useState("");
  const [pendingSource, setPendingSource] = useState<string | null>(null);
  const [issue, setIssue] = useState<LocationIssue | null>(null);
  const pendingRequest = useRef<AbortController | null>(null);
  const results = useMemo(
    () => findStores(demoStores, query, origin?.coordinates ?? null, radius),
    [query, origin, radius],
  );
  const listPadding = useMemo(
    () => ({ paddingHorizontal: 16, paddingTop: 16, paddingBottom: bottom + 16 }),
    [bottom],
  );

  useEffect(() => () => pendingRequest.current?.abort(), []);

  function returnToStores() {
    pendingRequest.current?.abort();
    pendingRequest.current = null;
    setPendingSource(null);
    setIssue(null);
    setChoosingOrigin(false);
  }

  async function chooseOrigin(source: LocationSource, label: string, sourceId: string) {
    if (pendingRequest.current) return;
    const request = new AbortController();
    pendingRequest.current = request;
    Keyboard.dismiss();
    setIssue(null);
    setPendingSource(sourceId);

    const result = await resolveStoreLocation(source);
    if (request.signal.aborted) return;
    pendingRequest.current = null;
    setPendingSource(null);

    if ("issue" in result) {
      setIssue(result.issue);
      return;
    }

    setOrigin({ coordinates: result.coordinates, label });
    setRadius(defaultRadius);
    setChoosingOrigin(false);
  }

  function submitAddress() {
    const trimmed = address.trim();
    if (trimmed) void chooseOrigin({ address: trimmed }, trimmed, "typed");
  }

  function openMaps(coordinates: Coordinates) {
    Keyboard.dismiss();
    void Linking.openURL(getStoreMapsUrl(coordinates)).catch(() => {
      Alert.alert(t("stores.mapsFailed"));
    });
  }

  return (
    <AppSheet
      snapPoints={snapPoints}
      header={{
        title: choosingOrigin ? t("stores.chooseOrigin") : t("stores.title"),
        icon: (
          <View className="h-10 w-10 items-center justify-center rounded-md bg-surface-container">
            {choosingOrigin ? <MapPin color={colors.primary} size={20} /> : <StoreIcon color={colors.primary} size={20} />}
          </View>
        ),
      }}
      backdropLabel={t("common.close")}
      onBack={choosingOrigin ? returnToStores : undefined}
      onDismiss={onClose}
    >
      {choosingOrigin ? (
        <FlashList
          key="addresses"
          contentContainerStyle={listPadding}
          data={savedAddresses}
          keyboardShouldPersistTaps="handled"
          keyExtractor={(item) => item.id}
          renderScrollComponent={renderScrollComponent}
          ListHeaderComponent={
            <View className="mb-4 gap-3">
              <Input
                inputComponent={SheetTextInput}
                label={t("stores.addressLabel")}
                placeholder={t("stores.addressPlaceholder")}
                value={address}
                autoCorrect={false}
                editable={pendingSource === null}
                onChangeText={setAddress}
                onSubmitEditing={submitAddress}
                returnKeyType="search"
              />
              <PrimaryBtn
                fullWidth
                title={t("stores.searchAddress")}
                disabled={!address.trim() || pendingSource !== null}
                loading={pendingSource === "typed"}
                onPress={submitAddress}
              />
              <PrimaryBtn
                fullWidth
                variant="secondary"
                title={t("stores.useCurrentLocation")}
                leadingIcon={<LocateFixed color={colors.primary} size={18} />}
                disabled={pendingSource !== null}
                loading={pendingSource === "current"}
                onPress={() => {
                  void chooseOrigin({ current: true }, t("stores.currentLocation"), "current");
                }}
              />
              {issue ? (
                <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">
                  {t(`stores.${issue}`)}
                </Text>
              ) : null}
              {savedAddresses.length > 0 ? (
                <Text accessibilityRole="header" className="mt-2 font-vietnam text-body-emphasis text-ink">
                  {t("stores.savedAddresses")}
                </Text>
              ) : null}
            </View>
          }
          renderItem={({ item }) => {
            const formatted = item.label;
            const sourceId = `saved:${item.id}`;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: pendingSource !== null, busy: pendingSource === sourceId }}
                className="mb-2 min-h-12 flex-row items-center gap-3 rounded-md border border-card-border bg-surface-soft px-3 py-3 active:bg-surface-container disabled:opacity-60"
                disabled={pendingSource !== null}
                onPress={() => void chooseOrigin({ address: formatted }, formatted, sourceId)}
              >
                <MapPin color={colors.primary} size={18} />
                <Text className="flex-1 font-vietnam text-body-sm text-ink">{formatted}</Text>
                {pendingSource === sourceId ? (
                  <Text className="font-vietnam text-label-sm text-muted">{t("stores.locating")}</Text>
                ) : <ChevronRight color={colors.muted} size={16} />}
              </Pressable>
            );
          }}
        />
      ) : (
        <FlashList
          key="stores"
          contentContainerStyle={listPadding}
          data={results}
          keyboardShouldPersistTaps="handled"
          keyExtractor={({ store }) => store.id}
          maintainVisibleContentPosition={maintainVisibleContentPosition}
          renderScrollComponent={renderScrollComponent}
          ListHeaderComponent={
            <View className="mb-3 gap-3">
              <SearchInput
                inputComponent={SheetTextInput}
                accessibilityLabel={t("stores.searchStores")}
                placeholder={t("stores.searchStores")}
                value={query}
                autoCorrect={false}
                onChangeText={setQuery}
                onClear={() => setQuery("")}
              />
              <View className="gap-2 rounded-lg bg-surface-container-low px-3 py-2">
                <View className="flex-row items-center">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={origin
                      ? t("stores.changeOrigin", { location: origin.label })
                      : t("stores.chooseOrigin")}
                    className="min-h-12 flex-1 flex-row items-center gap-2"
                    onPress={() => {
                      Keyboard.dismiss();
                      setChoosingOrigin(true);
                    }}
                  >
                    <LocateFixed color={colors.primary} size={19} />
                    <Text className="flex-1 font-vietnam text-label-md text-primary">
                      {origin?.label ?? t("stores.chooseOrigin")}
                    </Text>
                    <ChevronRight color={colors.primary} size={16} />
                  </Pressable>
                  {origin ? (
                    <IconButton
                      label={t("stores.clearOrigin")}
                      size="lg"
                      icon={<X color={colors.muted} size={18} />}
                      onPress={() => setOrigin(null)}
                    />
                  ) : null}
                </View>
                {origin ? (
                  <View className="flex-row flex-wrap gap-2" accessibilityLabel={t("stores.radius")}>
                    {storeRadii.map((option) => {
                      const selected = option === radius;
                      return (
                        <Pressable
                          key={option}
                          accessibilityRole="button"
                          accessibilityState={{ selected }}
                          className={cn(
                            "min-h-12 justify-center rounded-full border px-3",
                            selected ? "border-primary bg-primary" : "border-border bg-surface active:bg-surface-soft",
                          )}
                          onPress={() => setRadius(option)}
                        >
                          <Text className={cn("font-vietnam text-label-md", selected ? "text-on-primary" : "text-ink")}>
                            {option === "all" ? t("stores.allDistances") : t("stores.kilometers", { distance: option })}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}
              </View>
              <View className="flex-row flex-wrap items-center justify-between gap-2">
                <Text accessibilityLiveRegion="polite" className="font-vietnam text-body-emphasis text-ink">
                  {t("stores.resultCount", { count: results.length })}
                </Text>
                <Text className="font-vietnam text-body-sm text-muted">{t("stores.demoData")}</Text>
              </View>
              {origin ? (
                <Text className="font-vietnam text-body-sm text-muted">{t("stores.distanceHint")}</Text>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            <View className="items-center gap-2 rounded-lg border border-card-border px-4 py-6">
              <Text className="text-center font-vietnam text-body-emphasis text-ink">
                {t("stores.noResults")}
              </Text>
              {origin && radius !== "all" ? (
                <PrimaryBtn variant="ghost" fullWidth title={t("stores.expandRadius")} onPress={() => setRadius("all")} />
              ) : null}
              {query.trim() ? (
                <PrimaryBtn variant="ghost" fullWidth title={t("common.clearSearch")} onPress={() => setQuery("")} />
              ) : null}
            </View>
          }
          renderItem={({ item }) => <StoreCard result={item} onOpenMaps={() => openMaps(item.store.coordinates)} />}
        />
      )}
    </AppSheet>
  );
}
