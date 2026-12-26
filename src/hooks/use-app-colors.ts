import { useAppStore } from "@/stores/app-store";
import { useColorScheme } from "react-native";

export type AppColors = {
  primary: string;
  commerceAction: string;
  onCommerceAction: string;
  onPrimary: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  onSecondaryContainer: string;
  ink: string;
  muted: string;
  danger: string;
  onDanger: string;
  warning: string;
  cold: string;
  rating: string;
  voucherLime: string;
  onVoucherLime: string;
  border: string;
  canvas: string;
  authBackgroundColors: readonly [string, string, string, string, string, string];
  authCardShadow: string;
  surface: string;
  surfaceContainer: string;
  surfaceRaised: string;
  logoStart: string;
  logoEnd: string;
  photoScrim: string;
  onPhoto: string;
  isDark: boolean;
};

/** Lucide icons and native props need concrete colors rather than NativeWind classes. */
export function useAppColors(): AppColors {
  const themeMode = useAppStore((state) => state.themeMode);
  const deviceScheme = useColorScheme();
  const isDark = (themeMode === "system" ? deviceScheme : themeMode) === "dark";

  return {
    primary: isDark ? "#38C172" : "#006B35",
    commerceAction: isDark ? "#38C172" : "#58A500",
    onCommerceAction: isDark ? "#121614" : "#FFFFFF",
    onPrimary: isDark ? "#121614" : "#FFFFFF",
    onPrimaryContainer: isDark ? "#121614" : "#006B35",
    secondary: "#58A500",
    onSecondary: isDark ? "#121614" : "#FFFFFF",
    onSecondaryContainer: isDark ? "#F0FDF4" : "#006B35",
    ink: isDark ? "#F0FDF4" : "#000000",
    muted: isDark ? "#94A3B8" : "#6B7280",
    danger: isDark ? "#FFB4AB" : "#BA1A1A",
    onDanger: isDark ? "#690005" : "#FFFFFF",
    warning: isDark ? "#FCD34D" : "#92400E",
    cold: isDark ? "#7DD3FC" : "#075985",
    rating: isDark ? "#FBBF24" : "#F59E0B",
    voucherLime: "#A4F95D",
    onVoucherLime: "#0C2000",
    border: isDark ? "#2D3730" : "#E5E7EB",
    canvas: isDark ? "#121614" : "#FFFFFF",
    authBackgroundColors: ["#FFFFFF", "#D2E8FF", "#73B1FF", "#2563EB", "#1E40AF", "#0B2161"],
    authCardShadow: "#0F2B5C",
    surface: isDark ? "#1A201C" : "#FFFFFF",
    surfaceContainer: isDark ? "#242C26" : "#EBF6E9",
    surfaceRaised: isDark ? "#242C26" : "#F9FAF7",
    logoStart: "#0877C5",
    logoEnd: "#0D3D77",
    photoScrim: "#121614",
    onPhoto: "#FFFFFF",
    isDark,
  };
}
