import { env } from "@/config/env";
import api from "@/lib/axios";
import type { LocationGeocodedAddress } from "expo-location";
import { z } from "zod";

const geoapifyPropertiesSchema = z
  .object({
    country_code: z.string().nullish(),
    state: z.string().nullish(),
    county: z.string().nullish(),
    city: z.string().nullish(),
    district: z.string().nullish(),
    suburb: z.string().nullish(),
    street: z.string().nullish(),
    housenumber: z.string().nullish(),
    name: z.string().nullish(),
    address_line1: z.string().nullish(),
    address_line2: z.string().nullish(),
    formatted: z.string().nullish(),
  })
  .passthrough();

const geoapifyResponseSchema = z
  .object({
    features: z
      .array(z.object({ properties: geoapifyPropertiesSchema }).passthrough())
      .default([]),
  })
  .passthrough();

function reverseEndpoint(configuredUrl: string) {
  return configuredUrl.replace(
    /\/geocode\/(?:search|reverse)\/?$/i,
    "/geocode/reverse",
  );
}

export const geoapifyApi = {
  reverse: async (
    coordinates: { latitude: number; longitude: number },
    signal: AbortSignal,
  ): Promise<LocationGeocodedAddress | null> => {
    const endpoint = env.EXPO_PUBLIC_URL_GEOAPIFY;
    const apiKey = env.EXPO_PUBLIC_API_KEY_GEOAPIFY;
    if (!endpoint || !apiKey) return null;

    const { data } = await api.get<unknown>(reverseEndpoint(endpoint), {
      timeout: 3_000,
      signal,
      params: {
        lat: coordinates.latitude,
        lon: coordinates.longitude,
        limit: 1,
        format: "geojson",
        lang: "vi",
        apiKey,
      },
    });
    const properties =
      geoapifyResponseSchema.parse(data).features[0]?.properties;
    if (!properties) return null;

    const addressLines = [
      properties.address_line1,
      properties.address_line2,
    ].filter((part): part is string => Boolean(part?.trim()));

    return {
      country: null,
      postalCode: null,
      timezone: null,
      isoCountryCode: properties.country_code?.toUpperCase() ?? null,
      region: properties.state ?? null,
      subregion: properties.county ?? null,
      district: properties.suburb ?? properties.district ?? null,
      city: properties.city ?? null,
      street: properties.street ?? null,
      streetNumber: properties.housenumber ?? null,
      name: properties.name ?? null,
      formattedAddress: addressLines.join(", ") || properties.formatted || null,
    };
  },
};
