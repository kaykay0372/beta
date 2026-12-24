import { useState } from "react";
import { View } from "react-native";

import { band } from "@/lib/game/rules";
import type { NewRoute, Wall } from "@/lib/game/types";

import { Field, GradeStepper, PixelButton, T, WallPicker } from "./ui";

/** The wall, grade and wording of one problem, for setting a new route or changing one. */
export function RouteForm({
  walls,
  initial,
  submitLabel,
  onSubmit,
}: {
  walls: Wall[];
  initial?: NewRoute;
  submitLabel: string;
  onSubmit: (route: NewRoute) => void;
}) {
  const [wallId, setWallId] = useState(initial?.wallId ?? walls[0]?.id ?? "");
  const [grade, setGrade] = useState(initial?.grade ?? 3);
  const [text, setText] = useState(initial?.text ?? "");
  const wall = walls.find((w) => w.id === wallId);
  return (
    <View className="gap-inset">
      <View className="gap-stack">
        <T className="text-[13px] leading-[17px] text-muted-foreground">Wall{wall?.theme ? `: ${wall.theme}` : ""}</T>
        <WallPicker walls={walls} value={wallId} onChange={setWallId} />
      </View>
      <View className="gap-stack">
        <T className="text-[13px] leading-[17px] text-muted-foreground">
          Grade: {band(grade).name}, {band(grade).feel}
        </T>
        <GradeStepper value={grade} onChange={setGrade} />
      </View>
      <Field label="The problem" value={text} onChangeText={setText} multiline placeholder="Ask something you want to know" />
      <PixelButton
        tone="primary"
        label={submitLabel}
        disabled={text.trim().length === 0 || !wallId}
        onPress={() => onSubmit({ wallId, grade, text: text.trim() })}
      />
    </View>
  );
}
