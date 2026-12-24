import { Image } from "expo-image";
import type { ReactNode, Ref } from "react";
import {
  Platform,
  Pressable,
  Text as RNText,
  type StyleProp,
  type TextInputInstance,
  type TextInputProps,
  type TextProps,
  TextInput,
  View,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { gradeLabel, MAX_GRADE } from "@/lib/game/rules";
import type { Wall } from "@/lib/game/types";
import { holds, INK } from "@/lib/game/walls";
import { tick } from "@/lib/haptics";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Text in the app's pixel lettering. */
export function T({ bold, className, ...props }: TextProps & { bold?: boolean }) {
  return <RNText className={cn(bold ? "font-pixelbold" : "font-pixel", "text-[17px] leading-[23px] text-foreground", className)} {...props} />;
}

/** A chunky outlined block with a hard pixel shadow, the gym's one material. */
export function PixelBox({
  children,
  className,
  color,
  shadow = 4,
  style,
}: {
  children?: ReactNode;
  className?: string;
  /** A hold colour for the face; leave out for the chalk card colour. */
  color?: string;
  shadow?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[{ paddingRight: shadow, paddingBottom: shadow }, style]}>
      <View className="absolute rounded-control bg-border" style={{ left: shadow, top: shadow, right: 0, bottom: 0 }} />
      <View
        className={cn("grow overflow-hidden rounded-control border-2 border-border bg-card", className)}
        style={color ? { backgroundColor: color } : undefined}
      >
        {children}
      </View>
    </View>
  );
}

type Tone = "primary" | "card" | "quiet";

export function PixelButton({
  label,
  detail,
  onPress,
  tone = "card",
  disabled,
  className,
}: {
  label: string;
  detail?: string;
  onPress: () => void;
  tone?: Tone;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={detail ? `${label}. ${detail}` : label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={() => {
        tick();
        onPress();
      }}
      className={cn("active:opacity-70", disabled && "opacity-40", className)}
    >
      <PixelBox
        shadow={tone === "quiet" ? 0 : 4}
        className={cn(
          "min-h-[48px] items-center justify-center px-inset py-stack",
          tone === "primary" && "bg-primary",
          tone === "quiet" && "border-0 bg-muted",
        )}
      >
        <T bold className={cn("text-center", tone === "primary" && "text-primary-foreground")}>
          {label}
        </T>
        {detail ? (
          <T className={cn("text-center text-[13px] leading-[17px] text-muted-foreground", tone === "primary" && "text-primary-foreground")}>
            {detail}
          </T>
        ) : null}
      </PixelBox>
    </Pressable>
  );
}

/** The grade as a taped tag, in the wall's hold colour. */
export function GradeTag({ grade, wall, size = "md" }: { grade: number; wall?: Wall; size?: "md" | "lg" }) {
  return (
    <View
      className="self-start rounded-[4px] border-2 border-border px-stack"
      style={{ backgroundColor: wall ? holds[wall.hold].color : holds.sloper.color }}
    >
      <RNText className={cn("font-pixelbold", size === "lg" ? "text-[28px] leading-[34px]" : "text-[15px] leading-[21px]")} style={{ color: INK }}>
        {gradeLabel(grade)}
      </RNText>
    </View>
  );
}

export function HoldImage({ wall, size }: { wall: Wall; size: number }) {
  return <Image source={holds[wall.hold].image} style={{ width: size, height: size }} contentFit="contain" accessibilityLabel={`${holds[wall.hold].name} hold`} />;
}

export function Field({
  label,
  className,
  ref,
  ...props
}: TextInputProps & { label: string; className?: string; ref?: Ref<TextInputInstance> }) {
  const c = useThemeColors();
  return (
    <View className="gap-inline">
      <T className="text-[13px] leading-[17px] text-muted-foreground">{label}</T>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        placeholderTextColor={c.mutedForeground}
        className={cn(
          "min-h-[48px] rounded-control border-2 border-border bg-input px-item py-stack font-pixel text-[17px] text-foreground",
          props.multiline && "min-h-[96px]",
          className,
        )}
        textAlignVertical={props.multiline ? "top" : "center"}
        {...props}
      />
    </View>
  );
}

export function GradeStepper({ value, onChange }: { value: number; onChange: (grade: number) => void }) {
  const step = (by: number) => onChange(Math.max(0, Math.min(MAX_GRADE, value + by)));
  return (
    <View className="flex-row items-center gap-item">
      <PixelButton label="-" onPress={() => step(-1)} disabled={value <= 0} className="w-[56px]" />
      <View className="min-w-[72px] items-center" accessibilityLabel={`Grade ${gradeLabel(value)}`}>
        <T bold className="text-[28px] leading-[34px]">
          {gradeLabel(value)}
        </T>
      </View>
      <PixelButton label="+" onPress={() => step(1)} disabled={value >= MAX_GRADE} className="w-[56px]" />
    </View>
  );
}

/** One wall chosen from the set, as hold-coloured chips. */
export function WallPicker({ walls, value, onChange }: { walls: Wall[]; value: string; onChange: (id: string) => void }) {
  return (
    <View className="flex-row flex-wrap gap-stack">
      {walls.map((w) => {
        const selected = w.id === value;
        return (
          <Pressable
            key={w.id}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={`${w.name} wall`}
            onPress={() => {
              tick();
              onChange(w.id);
            }}
            className={cn("min-h-[44px] flex-row items-center gap-stack rounded-control border-2 px-item active:opacity-70", selected ? "border-border" : "border-transparent bg-muted")}
            style={selected ? { backgroundColor: holds[w.hold].color } : undefined}
          >
            <HoldImage wall={w} size={24} />
            {selected ? (
              <RNText className="font-pixelbold text-[15px]" style={{ color: INK }}>
                {w.name}
              </RNText>
            ) : (
              <T className="text-[15px]">{w.name}</T>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

/** Top and bottom room for a tab's scroll view on each platform. */
export function useTabInsets(): { paddingTop: number; paddingBottom: number } {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  if (Platform.OS === "ios") return { paddingTop: 0, paddingBottom: 32 };
  if (Platform.OS === "android") return { paddingTop: insets.top, paddingBottom: 32 };
  return { paddingTop: insets.top, paddingBottom: clearance + 32 };
}
