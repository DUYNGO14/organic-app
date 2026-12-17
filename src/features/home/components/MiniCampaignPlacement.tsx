import { router, usePathname } from "expo-router";
import { miniCampaignConfig } from "../config/mini-campaign.config";
import type { HomeMiniCampaign } from "../api/fixtures/home.data";
import { MiniCampaignPopup } from "./MiniCampaignPopup";

export function MiniCampaignPlacement() {
  const pathname = usePathname();
  const activeTab = pathname.split("/")[1] ?? "";

  function openCampaign(campaign: HomeMiniCampaign) {
    if (campaign.target.type === "product") {
      router.push({
        pathname: "/(product)/product/[productId]",
        params: { productId: campaign.target.productId },
      });
      return;
    }
    router.navigate({
      pathname: "/(tabs)/categories",
      params: { resetId: String(Date.now()) },
    });
  }

  if (!miniCampaignConfig.enabledTabs.some((tab) => tab === activeTab)) return null;

  return (
    <MiniCampaignPopup
      key={activeTab}
      campaigns={miniCampaignConfig.campaigns}
      onCampaignPress={openCampaign}
    />
  );
}
