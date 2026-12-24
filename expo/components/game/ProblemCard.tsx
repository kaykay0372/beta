import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { gradeLabel } from "@/lib/game/rules";
import type { Problem, Wall } from "@/lib/game/types";
import { holds, INK, shortDate } from "@/lib/game/walls";
import { tick } from "@/lib/haptics";
import { tempo, useReduceMotion } from "@/lib/motion";

import { GradeTag, HoldImage, PixelBox, T } from "./ui";

type Props = {
  problem: Problem;
  wall: Wall;
  /** True shows the problem; false shows the wall and grade only. */
  faceUp: boolean;
  onPress?: () => void;
  width: number;
  large?: boolean;
  dimmed?: boolean;
};

const RATIO = 1.4;

/** A two-sided problem card: the wall's hold and the grade on its back, the question on its face. */
export function ProblemCard({ problem, wall, faceUp, onPress, width, large, dimmed }: Props) {
  const reduceMotion = useReduceMotion();
  const turn = useSharedValue(faceUp ? 180 : 0);
  useEffect(() => {
    const to = faceUp ? 180 : 0;
    turn.value = reduceMotion ? to : withSpring(to, { dampingRatio: 1, duration: tempo.card });
  }, [faceUp, reduceMotion, turn]);

  const sent = problem.sends.length > 0;
  const last = sent ? problem.sends[problem.sends.length - 1] : null;
  const label = faceUp
    ? `${gradeLabel(problem.grade)}, ${wall.name}. ${problem.text}`
    : `${gradeLabel(problem.grade)}, ${wall.name} wall, face down${sent ? ", sent" : ""}${problem.retired ? ", retired" : ""}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={onPress ? "Turns the card over" : undefined}
      disabled={!onPress}
      onPress={() => {
        tick();
        onPress?.();
      }}
      style={{ width, height: Math.round(width * RATIO), opacity: dimmed ? 0.45 : 1 }}
    >
      <Side turn={turn} offset={0}>
        <PixelBox color={holds[wall.hold].color} style={styles.fill} className="justify-between p-stack">
          <View className="flex-row items-start justify-between">
            <Text className={large ? "font-pixelbold text-[34px] leading-[40px]" : "font-pixelbold text-[22px] leading-[28px]"} style={{ color: INK }}>
              {gradeLabel(problem.grade)}
            </Text>
            {problem.retired ? <Stamp text="OUT" /> : sent ? <Stamp text="SENT" /> : null}
          </View>
          <View className="items-center">
            <HoldImage wall={wall} size={Math.round(width * 0.5)} />
          </View>
          <Text className="font-pixel text-[13px] leading-[17px]" style={{ color: INK }} numberOfLines={2}>
            {wall.name}
          </Text>
        </PixelBox>
      </Side>
      <Side turn={turn} offset={180}>
        <PixelBox style={styles.fill} className={large ? "justify-between p-inset" : "justify-between p-stack"}>
          <View className="flex-row items-center justify-between">
            <GradeTag grade={problem.grade} wall={wall} />
            <HoldImage wall={wall} size={large ? 32 : 24} />
          </View>
          <T bold={large} numberOfLines={large ? undefined : 8} className={large ? "text-[22px] leading-[28px]" : "text-[15px] leading-[19px]"}>
            {problem.text}
          </T>
          <T className="text-[13px] leading-[17px] text-muted-foreground" numberOfLines={2}>
            {last ? `Sent ${shortDate(last.date)}${last.by ? ` by ${last.by}` : ""}` : problem.retired ? "Retired" : "Unsent"}
          </T>
        </PixelBox>
      </Side>
    </Pressable>
  );
}

function Stamp({ text }: { text: string }) {
  return (
    <View className="rounded-[4px] border-2 px-inline" style={{ borderColor: INK, backgroundColor: "#fff8ea" }}>
      <Text className="font-pixelbold text-[11px] leading-[15px]" style={{ color: INK }}>
        {text}
      </Text>
    </View>
  );
}

// The face is pre-turned 180 degrees; each side also hides past edge-on, for renderers without backface culling.
function Side({ turn, offset, children }: { turn: SharedValue<number>; offset: number; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const angle = turn.value + offset;
    return {
      opacity: Math.cos((angle * Math.PI) / 180) > 0 ? 1 : 0,
      transform: [{ perspective: 900 }, { rotateY: `${angle}deg` }],
    };
  });
  return <Animated.View style={[styles.side, style]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  side: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backfaceVisibility: "hidden" },
  fill: { flex: 1 },
});
