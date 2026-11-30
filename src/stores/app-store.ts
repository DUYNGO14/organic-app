  // # theme, language, onboarding
import { create } from "zustand";
import { storage } from "@/utils/secure-store";

export type ThemeMode = "system" | "light" | "dark";

type AppState = {
  themeMode: ThemeMode;
  isThemeHydrated: boolean;
  hydrateTheme: () => Promise<void>;
  setThemeMode: (mode: ThemeMode) => void;
};

export const useAppStore = create<AppState>((set) => ({
  themeMode: "light",
  isThemeHydrated: false,
  hydrateTheme: async () => {
    try {
      const storedMode = await storage.getString("appearance.themeMode");
      if (storedMode === "system" || storedMode === "light" || storedMode === "dark") {
        set({ themeMode: storedMode });
      }
    } catch {
      // Keep the current theme if device storage is unavailable.
    } finally {
      set({ isThemeHydrated: true });
    }
  },
  setThemeMode: (themeMode) => {
    set({ themeMode });
    void storage.setString("appearance.themeMode", themeMode).catch(() => {
      // Preserve the in-memory theme choice if device storage is unavailable.
    });
  },
}));
