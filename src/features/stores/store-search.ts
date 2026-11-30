import type { Coordinates, Store } from "./api/fixtures/stores.data";

export const storeRadii = [5, 10, 20, "all"] as const;
export type StoreRadius = (typeof storeRadii)[number];

export type StoreResult = {
  store: Store;
  distanceKm: number | null;
};

function normalizeSearch(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function distanceBetween(from: Coordinates, to: Coordinates) {
  const radians = Math.PI / 180;
  const latitudeDelta = (to.latitude - from.latitude) * radians;
  const longitudeDelta = (to.longitude - from.longitude) * radians;
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(from.latitude * radians) *
      Math.cos(to.latitude * radians) *
      Math.sin(longitudeDelta / 2) ** 2;

  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, haversine)));
}

export function findStores(
  stores: readonly Store[],
  query: string,
  origin: Coordinates | null,
  radius: StoreRadius,
): StoreResult[] {
  const terms = normalizeSearch(query).split(" ").filter(Boolean);
  const matchingStores = stores.filter(({ name, address }) => {
    const searchableText = normalizeSearch(`${name} ${address}`);
    return terms.every((term) => searchableText.includes(term));
  });

  if (!origin) return matchingStores.map((store) => ({ store, distanceKm: null }));

  return matchingStores
    .map((store) => ({ store, distanceKm: distanceBetween(origin, store.coordinates) }))
    .filter(({ distanceKm }) => radius === "all" || distanceKm <= radius)
    .sort((first, second) => first.distanceKm - second.distanceKm);
}

export function getStoreMapsUrl({ latitude, longitude }: Coordinates) {
  const query = encodeURIComponent(`${latitude},${longitude}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}
