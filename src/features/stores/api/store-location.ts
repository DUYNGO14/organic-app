import * as Location from "expo-location";
import { Platform } from "react-native";
import type { Coordinates } from "./fixtures/stores.data";

export type LocationSource = { address: string } | { current: true };

type LocationIssue =
  | "permissionDenied"
  | "permissionBlocked"
  | "servicesDisabled"
  | "addressNotFound"
  | "addressUnavailable"
  | "locationFailed";

export type LocationResult = { coordinates: Coordinates } | { issue: LocationIssue };

function withLocationTimeout<T>(request: Promise<T>): Promise<T> {
  let timeout: ReturnType<typeof setTimeout>;
  const deadline = new Promise<never>((_, reject) => {
    timeout = setTimeout(() => reject(new Error("Location request timed out")), 12_000);
  });
  return Promise.race([request, deadline]).finally(() => clearTimeout(timeout));
}

export async function resolveStoreLocation(source: LocationSource): Promise<LocationResult> {
  try {
    if ("address" in source && Platform.OS === "web") {
      return { issue: "addressUnavailable" };
    }

    if ("current" in source || Platform.OS === "android") {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        return { issue: permission.canAskAgain ? "permissionDenied" : "permissionBlocked" };
      }
    }

    if ("address" in source) {
      const [match] = await withLocationTimeout(Location.geocodeAsync(source.address));
      return match
        ? { coordinates: { latitude: match.latitude, longitude: match.longitude } }
        : { issue: "addressNotFound" };
    }

    if (!(await Location.hasServicesEnabledAsync())) return { issue: "servicesDisabled" };

    const { coords } = await withLocationTimeout(
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
    );
    return { coordinates: { latitude: coords.latitude, longitude: coords.longitude } };
  } catch {
    return { issue: "locationFailed" };
  }
}
