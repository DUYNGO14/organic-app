import { useAuthStore } from "@/features/auth/public";
import { useCampaignEnvironment } from "@/features/campaigns/hooks/use-campaign-environment";
import { loadCampaigns } from "@/features/campaigns/services/campaigns.service";
import { campaignHistoryKey, useCampaignStore } from "@/features/campaigns/store/campaign.store";
import { campaignIsActive, canDisplayCampaign } from "@/features/campaigns/utils/campaign-eligibility";
import { campaignActionValid } from "@/features/campaigns/utils/campaign.actions";
import { useVoucherBuyer } from "@/features/vouchers/public";
import { type CampaignSlot } from "@/types/campaign";
import { useQuery } from "@tanstack/react-query";
import { usePathname } from "expo-router";
import { useEffect, useRef, useState } from "react";

export function useCampaignPlayback() {
  const path = usePathname();
  const ready = useAuthStore((state) => state.phase === "ready" && state.hasCompletedOnboarding);
  const buyerId = useAuthStore((state) => String(state.session?.userId ?? "guest"));
  const buyer = useVoucherBuyer();
  const environmentReady = useCampaignEnvironment();
  const state = useCampaignStore();
  const { data = [] } = useQuery({ queryKey: ["buyer-campaigns", "demo-v1"], queryFn: loadCampaigns, staleTime: 60_000 });
  const [slot, setSlot] = useState<CampaignSlot | null>(null);
  const [now, setNow] = useState(Date.now);
  const [after, setAfter] = useState(0);
  const [loadedAt, setLoadedAt] = useState(0);
  const shown = useRef(false);
  const failed = useRef(new Set<string>());
  const enabled = ready && environmentReady && (path === "/home" || path === "/categories");
  const identity = useRef(buyerId);
  useEffect(() => { useCampaignStore.getState().migrateLegacy(buyerId); }, [buyerId]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    const task = setTimeout(() => {
      if(identity.current !== buyerId) {
        identity.current = buyerId;
        shown.current = false;
        setSlot(null);
        setAfter(Date.now() + 500);
      }
    }, 0);
    return () => clearTimeout(task);
  }, [buyerId]);
  useEffect(() => {
    const task = setTimeout(() => {
      if(slot && (!enabled || !campaignIsActive(slot.campaign, now) || (slot.placement === "modal" && path !== "/home"))) {
        if(slot.placement === "mini" && shown.current) state.finish(slot, buyerId, "timeout", now);
        shown.current = false;
        setSlot(null);
        setAfter(now + 500);
        return;
      }
      if(slot || !enabled || now < after) return;
      const sorted = [...data].sort((a, b) => b.priority - a.priority || a.id.localeCompare(b.id));
      const placements = path === "/home" ? ["modal", "mini"] as const : ["mini"] as const;
      for(const placement of placements) {
        if(placement === "mini" && now < state.miniAfter) continue;
        const candidate = sorted.find((campaign) => !failed.current.has(`${campaign.id}:${placement}`)
          && campaignActionValid(campaign.action)
          && Boolean(campaign.artwork[placement === "mini" ? "mini" : "vi"])
          && canDisplayCampaign(campaign, placement, {
            at: now, signedIn: buyer.signedIn,
            purchasedShopIds: buyer.purchasedShopIds, dismissed: Boolean(state.dismissed[campaign.id]),
            history: state.history[campaignHistoryKey(buyerId, campaign.id, placement)], modalShown: state.modalShown
          }));
        if(candidate) { shown.current = false; setLoadedAt(0); setSlot({ campaign: candidate, placement }); break; }
      }
    }, 0);
    return () => clearTimeout(task);
  }, [after, buyer, buyerId, data, enabled, now, path, slot, state]);
  const imageLoaded = () => {
    if(!slot || shown.current || !enabled) return;
    shown.current = true;
    setLoadedAt(Date.now());
    state.markShown(slot, buyerId, Date.now());
  };
  const close = (kind: "click" | "dismiss" | "timeout") => {
    if(!slot) return;
    state.finish(slot, buyerId, kind, Date.now());
    shown.current = false;
    setSlot(null);
    setAfter(Date.now() + 500);
  };
  useEffect(() => {
    if(!slot) return;
    if(loadedAt && slot.placement === "modal") return;
    const timer = setTimeout(() => {
      if(loadedAt) close("timeout");
      else { failed.current.add(`${slot.campaign.id}:${slot.placement}`); setSlot(null); }
    }, loadedAt ? 12_000 : 15_000);
    return () => clearTimeout(timer);
    // Timer belongs to this slot, not to the 500 ms eligibility clock.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slot, loadedAt]);
  return {
    slot: enabled ? slot : null, imageLoaded, close,
    imageFailed: () => { if(slot) failed.current.add(`${slot.campaign.id}:${slot.placement}`); setSlot(null); }
  };
}
