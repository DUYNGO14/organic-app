import { type LocationResult } from "@/features/stores/api/store-location";
import { type Coordinates } from "@/types/store";

export const snapPoints = ["85%"];

export const defaultRadius = 5;

export const maintainVisibleContentPosition = { disabled: true };

export type SearchOrigin = { coordinates: Coordinates; label: string };

export type LocationIssue = Extract<LocationResult, { issue: string }>["issue"];
