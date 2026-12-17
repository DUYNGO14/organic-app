import { useAppColors } from "@/hooks/use-app-colors";

export const inputMetrics = {
  height: 48,
  radius: 8,
  sheetRadius: 16,
  spacing: 8,
  compactSpacing: 4,
  horizontalPadding: 16,
} as const;

/** Colors come from the app's existing light/dark tokens. */
export function useInputTheme() {
  const colors = useAppColors();
  return {
    ...colors,
    inputBorder: colors.isDark ? colors.border : "#D1D5DB",
    modalScrim: colors.isDark ? "rgba(18,22,20,0.72)" : "rgba(18,22,20,0.4)",
  };
}
