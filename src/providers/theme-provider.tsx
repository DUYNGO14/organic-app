import { useAppStore } from "@/stores/app-store";
import { colorScheme } from "nativewind";
import { useEffect, useLayoutEffect, type PropsWithChildren } from "react";

export function ThemeProvider({ children }: PropsWithChildren) {
  const themeMode = useAppStore((state) => state.themeMode);
  const isThemeHydrated = useAppStore((state) => state.isThemeHydrated);
  const hydrateTheme = useAppStore((state) => state.hydrateTheme);

  useEffect(() => {
    void hydrateTheme();
  }, [hydrateTheme]);

  useLayoutEffect(() => {
    if (!isThemeHydrated) return;
    colorScheme.set(themeMode);
  }, [isThemeHydrated, themeMode]);

  return isThemeHydrated ? children : null;
}
