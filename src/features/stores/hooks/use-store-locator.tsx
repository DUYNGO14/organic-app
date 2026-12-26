import { resolveStoreLocation, type LocationSource } from "@/features/stores/api/store-location";
import { findStores, getStoreMapsUrl, type StoreRadius } from "@/features/stores/store-search";
import { defaultRadius, LocationIssue, SearchOrigin } from "@/features/stores/utils/store-locator-options";
import { demoStores } from "@/fixtures/stores/stores.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { type Coordinates } from "@/types/store";
import { useBottomSheetScrollableCreator } from "@gorhom/bottom-sheet";
import * as Linking from "expo-linking";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Keyboard } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export function useStoreLocator({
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
    if(pendingRequest.current) return;
    const request = new AbortController();
    pendingRequest.current = request;
    Keyboard.dismiss();
    setIssue(null);
    setPendingSource(sourceId);

    const result = await resolveStoreLocation(source);
    if(request.signal.aborted) return;
    pendingRequest.current = null;
    setPendingSource(null);

    if("issue" in result) {
      setIssue(result.issue);
      return;
    }

    setOrigin({ coordinates: result.coordinates, label });
    setRadius(defaultRadius);
    setChoosingOrigin(false);
  }
  function submitAddress() {
    const trimmed = address.trim();
    if(trimmed) void chooseOrigin({ address: trimmed }, trimmed, "typed");
  }
  function openMaps(coordinates: Coordinates) {
    Keyboard.dismiss();
    void Linking.openURL(getStoreMapsUrl(coordinates)).catch(() => {
      Alert.alert(t("stores.mapsFailed"));
    });
  }
  return { savedAddresses, onClose, t, colors, bottom, renderScrollComponent, query, setQuery, origin, setOrigin, radius, setRadius, choosingOrigin, setChoosingOrigin, address, setAddress, pendingSource, setPendingSource, issue, setIssue, pendingRequest, results, listPadding, returnToStores, chooseOrigin, submitAddress, openMaps };
}
