import { mmkvStorage } from "@/utils/mmkv";

const key = "adigo.promotion-demo.epoch.v1";
const saved = Number(mmkvStorage.getItem(key));
export const promotionDemoEpoch = Number.isFinite(saved) && saved > 0 ? saved : Date.now();
if(!(saved > 0)) mmkvStorage.setItem(key, String(promotionDemoEpoch));

export function vietnamDay(at: number) {
  return new Date(at + 7 * 3_600_000).toISOString().slice(0, 10);
}
