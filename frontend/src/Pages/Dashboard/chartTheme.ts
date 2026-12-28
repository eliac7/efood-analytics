import { useMemo } from "react";
import { useComputedColorScheme } from "@mantine/core";

/** Chart colours per theme. ApexCharts needs literal colours, not CSS vars. */
export function useChartTheme() {
  const isDark = useComputedColorScheme("light") === "dark";
  return useMemo(() => ({
    isDark,
    ink: isDark ? "#f2f1ef" : "#242323",
    ink2: isDark ? "#b6b5b3" : "#686765",
    line: isDark ? "#393939" : "#e6e5e3",
    panel: isDark ? "#222222" : "#ffffff",
    // The spending series keeps one hue everywhere; darker on light panels for contrast.
    spend: isDark ? "#e07868" : "#c42d19",
    // Category colours avoid mustard (spending) and tomato (strips).
    categories: isDark
      ? ["#d9cfbb", "#8fbf5a", "#6fb0d8", "#c79bdc", "#5fc4b4", "#d79a6a", "#a8b4c2", "#e58fb8", "#c9c46a"]
      : ["#3a3630", "#5f8a2e", "#2f7aa8", "#8a5aa8", "#1f8a7c", "#9a5a2b", "#5d6b7a", "#b0457a", "#7a7a2a"],
    fontFamily: '"Commissioner Variable", system-ui, sans-serif',
  }), [isDark]);
}

// Each known category keeps one colour slot in every chart.
const CATEGORY_SLOT: Record<string, number> = {
  ios: 0,
  android: 1,
  web: 2,
  paypal: 3,
  googlepay: 4,
  revolutpay: 5,
  cash: 6,
  credit_card: 7,
  applepay: 8,
};

export function categoryColor(name: string, palette: string[]) {
  const key = name.toLowerCase();
  const slot =
    CATEGORY_SLOT[key] ??
    [...key].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return palette[slot % palette.length];
}
