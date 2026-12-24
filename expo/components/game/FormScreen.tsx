import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

import { T } from "./ui";

export function BackButton({ label = "Back", onPress }: { label?: string; onPress?: () => void }) {
  const router = useRouter();
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress ?? (() => (router.canGoBack() ? router.back() : router.replace("/")))}
      className="min-h-[44px] min-w-[44px] flex-row items-center gap-inline self-start active:opacity-60"
    >
      <SymbolView {...symbolProps("chevron.left")} size={20} tintColor={c.foreground} />
      <T bold>{label}</T>
    </Pressable>
  );
}

/** A pushed screen with a back button, a title and a scrolling column that stays clear of the keyboard. */
export function FormScreen({ title, back, right, children }: { title?: string; back?: string; right?: ReactNode; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[readable, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 32 }]}
        contentContainerClassName="gap-inset px-margin"
      >
        <View className="flex-row items-center justify-between">
          <BackButton label={back} />
          {right}
        </View>
        {title ? (
          <T bold className="text-[28px] leading-[34px]">
            {title}
          </T>
        ) : null}
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
