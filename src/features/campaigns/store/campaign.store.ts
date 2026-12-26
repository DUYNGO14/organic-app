import { type CampaignHistory, type CampaignSlot } from "@/types/campaign";
import { mmkvStorage } from "@/utils/mmkv";
import { vietnamDay } from "@/utils/promotions/demo-promotion-clock";
import { recordPromotionEvent } from "@/utils/promotions/promotion-events";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type State = {
  history: Record<string, CampaignHistory>;
  dismissed: Record<string, boolean>;
  modalShown: boolean;
  miniAfter: number;
  markShown: (slot: CampaignSlot, buyerId: string, at: number) => void;
  finish: (slot: CampaignSlot, buyerId: string, kind: "click" | "dismiss" | "timeout", at: number) => void;
  migrateLegacy: (buyerId: string) => void;
  resetDemo: () => void;
};
export const campaignHistoryKey = (buyerId: string, id: string, placement: string) => `${buyerId}:${id}:${placement}`;

export const useCampaignStore = create<State>()(persist((set, get) => ({
  history: {}, dismissed: {}, modalShown: false, miniAfter: 0,
  markShown: (slot, buyerId, at) => {
    const key = campaignHistoryKey(buyerId, slot.campaign.id, slot.placement);
    const previous = get().history[key];
    const count = previous?.day === vietnamDay(at) ? previous.count + 1 : 1;
    set({
      history: { ...get().history, [key]: { day: vietnamDay(at), count } },
      modalShown: get().modalShown || slot.placement === "modal"
    });
    recordPromotionEvent({ kind: "impression", buyerId, subjectId: `${slot.campaign.id}:${slot.placement}`, at });
  },
  finish: (slot, buyerId, kind, at) => {
    if(kind !== "timeout") recordPromotionEvent({ kind, buyerId, subjectId: slot.campaign.id, at });
    set({
      dismissed: kind === "timeout" ? get().dismissed : { ...get().dismissed, [slot.campaign.id]: true },
      miniAfter: slot.placement === "mini" ? at + 90_000 : Math.max(get().miniAfter, at + 500)
    });
  },
  migrateLegacy: (buyerId) => {
    const key = campaignHistoryKey(buyerId, "chicken-launch", "modal");
    if(get().history[key] || mmkvStorage.getItem("home.thien-thao-chicken-popup.seen") !== "true") return;
    set({ history: { ...get().history, [key]: { day: vietnamDay(Date.now()), count: 1 } } });
    mmkvStorage.removeItem?.("home.thien-thao-chicken-popup.seen");
  },
  resetDemo: () => set({ history: {}, dismissed: {}, modalShown: false, miniAfter: 0 }),
}), {
  name: "adigo.campaign-history.v1", storage: createJSONStorage(() => mmkvStorage),
  partialize: ({ history }) => ({ history })
}));
