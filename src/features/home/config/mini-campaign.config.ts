import type { HomeMiniCampaign } from "../api/fixtures/home.data";
import { homeMiniCampaigns } from "../api/fixtures/home.data";

export const miniCampaignConfig: {
  campaigns: readonly HomeMiniCampaign[];
  enabledTabs: readonly ("home" | "categories" | "farm" | "orders" | "profile")[];
  visibleDurationMs: number;
  repeatDelayMs: number;
  maxWidth: number;
  edgeGap: number;
  tabBarHeight: { android: number; ios: number; web: number };
} = {
  campaigns: homeMiniCampaigns,
  enabledTabs: ["home", "categories"],
  visibleDurationMs: 12_000,
  repeatDelayMs: 90_000,
  maxWidth: 90,
  edgeGap: 8,
  tabBarHeight: { android: 76, ios: 56, web: 72 },
};
