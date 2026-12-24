import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Beta is a pixel-art bouldering gym: plywood ground, chalk cards, plum ink, coral hold; things snap and flip.
// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f3e2bf",
    foreground: "#2b1b3d",
    card: "#fff8ea",
    cardForeground: "#2b1b3d",
    primary: "#f2647a",
    primaryForeground: "#2b1b3d",
    secondary: "#e8d2a8",
    secondaryForeground: "#2b1b3d",
    muted: "#e8d2a8",
    mutedForeground: "#634e68",
    destructive: "#b02030",
    destructiveForeground: "#ffffff",
    border: "#2b1b3d",
    input: "#fff8ea",
  },
  dark: {
    background: "#1f1730",
    foreground: "#fbeed3",
    card: "#31264a",
    cardForeground: "#fbeed3",
    primary: "#ff7d92",
    primaryForeground: "#2b1b3d",
    secondary: "#423560",
    secondaryForeground: "#fbeed3",
    muted: "#423560",
    mutedForeground: "#c7badb",
    destructive: "#ff7878",
    destructiveForeground: "#2b1b3d",
    border: "#0c0816",
    input: "#31264a",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
