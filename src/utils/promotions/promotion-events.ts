import { mmkvStorage } from "@/utils/mmkv";

export type PromotionEvent = {
  kind: "impression" | "click" | "dismiss" | "claim" | "redeem";
  buyerId: string;
  subjectId: string;
  at: number;
};
const key = "adigo.promotion-demo.events.v1";

export function readPromotionEvents(): PromotionEvent[] {
  try { return JSON.parse(String(mmkvStorage.getItem(key) ?? "[]")); }
  catch { return []; }
}

export function recordPromotionEvent(event: PromotionEvent) {
  mmkvStorage.setItem(key, JSON.stringify([...readPromotionEvents(), event].slice(-200)));
}
