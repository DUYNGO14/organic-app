import { channel } from "expo-updates";

export const authApiBaseUrl = process.env.EXPO_PUBLIC_AUTH_API_URL?.trim();
export const isDemoAuthEnabled = !authApiBaseUrl && (__DEV__ || channel === "preview");
