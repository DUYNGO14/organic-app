export type CampaignAction =
  | { type: "product"; productId: string }
  | { type: "shop"; shopId: string }
  | { type: "campaign"; campaignId: string }
  | { type: "voucher"; voucherId: string };

export type CampaignArtwork = {
  source: number | string;
  aspectRatio: number;
  button?: { top: number; left: number; width: number; height: number };
};

export type Campaign = {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  startsAt: number;
  endsAt: number;
  priority: number;
  audience: "all" | "members" | "new-shop";
  shopId?: string;
  placements: ("modal" | "mini")[];
  artwork: Partial<Record<"vi" | "en" | "mini", CampaignArtwork>>;
  action: CampaignAction;
  productIds: string[];
  voucherIds: string[];
};

export type CampaignHistory = { day: string; count: number };
export type CampaignSlot = { campaign: Campaign; placement: "modal" | "mini" };
