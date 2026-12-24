import { useSyncExternalStore } from "react";
import { AppState } from "react-native";

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
let appSubscription: ReturnType<typeof AppState.addEventListener> | undefined;
const snapshot = () => Math.floor(Date.now() / 1000) * 1000;
const tick = () => listeners.forEach((notify) => notify());

function startTimer() {
  if (!timer) timer = setInterval(tick, 1000);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    startTimer();
    appSubscription = AppState.addEventListener("change", (state) => {
      clearInterval(timer);
      timer = undefined;
      if (state === "active") { tick(); startTimer(); }
    });
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      clearInterval(timer);
      timer = undefined;
      appSubscription?.remove();
      appSubscription = undefined;
    }
  };
}

/** A shared foreground clock keeps visible cards consistent at promotion boundaries. */
export function usePromotionTime() {
  return useSyncExternalStore(subscribe, snapshot, () => 0);
}
