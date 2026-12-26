import { type Campaign, type CampaignHistory } from "@/types/campaign";
import { vietnamDay } from "@/utils/promotions/demo-promotion-clock";

export function campaignIsActive(campaign: Campaign, at: number) {
  return campaign.enabled && at >= campaign.startsAt && at < campaign.endsAt;
}

export function canDisplayCampaign(campaign: Campaign, placement: "modal" | "mini", context: {
  at: number; signedIn: boolean; purchasedShopIds: readonly string[];
  history?: CampaignHistory; dismissed: boolean; modalShown: boolean;
}) {
  if(!campaignIsActive(campaign, context.at) || !campaign.placements.includes(placement) || context.dismissed) return false;
  if(campaign.audience !== "all" && !context.signedIn) return false;
  if(campaign.audience === "new-shop" && (!campaign.shopId || context.purchasedShopIds.includes(campaign.shopId))) return false;
  if(placement === "modal" && context.modalShown) return false;
  const count = context.history?.day === vietnamDay(context.at) ? context.history.count : 0;
  return count < (placement === "modal" ? 1 : 3);
}
