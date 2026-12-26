import { usePromotionOverlays } from "@/stores/promotion-overlays.store";
import { useEffect, useState } from "react";
import { AppState, Keyboard, Platform } from "react-native";

export function useCampaignEnvironment() {
  const [active, setActive] = useState(AppState.currentState === "active");
  const [keyboard, setKeyboard] = useState(false);
  const sheets = usePromotionOverlays((state) => state.sheets);
  useEffect(() => {
    const app = AppState.addEventListener("change", (state) => setActive(state === "active"));
    const shown = Keyboard.addListener("keyboardDidShow", () => setKeyboard(true));
    const hidden = Keyboard.addListener("keyboardDidHide", () => setKeyboard(false));
    return () => { app.remove(); shown.remove(); hidden.remove(); };
  }, []);
  useEffect(() => {
    if(Platform.OS !== "web") return;
    const sync = () => {
      setActive(document.visibilityState === "visible");
      setKeyboard(["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName ?? ""));
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("focusin", sync);
    document.addEventListener("focusout", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("focusin", sync);
      document.removeEventListener("focusout", sync);
    };
  }, []);
  return active && !keyboard && sheets === 0;
}
