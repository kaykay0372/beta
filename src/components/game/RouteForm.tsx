import { useState } from "react";

import { band } from "@/game/rules";
import type { NewRoute, Wall } from "@/game/types";

import { Field, GradeStepper, PixelButton, text as type, WallPicker } from "./ui";

/** The wall, grade and wording of one problem, for setting a new route or changing one. */
export function RouteForm({
  walls,
  initial,
  submitLabel,
  onSubmit,
}: {
  walls: Wall[];
  initial?: NewRoute | undefined;
  submitLabel: string;
  onSubmit: (route: NewRoute) => void;
}) {
  const [wallId, setWallId] = useState(initial?.wallId ?? walls[0]?.id ?? "");
  const [grade, setGrade] = useState(initial?.grade ?? 3);
  const [text, setText] = useState(initial?.text ?? "");
  const wall = walls.find((w) => w.id === wallId);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <span className={type.small}>Wall{wall?.theme ? `: ${wall.theme}` : ""}</span>
        <WallPicker walls={walls} value={wallId} onChange={setWallId} />
      </div>
      <div className="flex flex-col gap-2">
        <span className={type.small}>
          Grade: {band(grade).name}, {band(grade).feel}
        </span>
        <GradeStepper value={grade} onChange={setGrade} />
      </div>
      <Field
        label="The problem"
        value={text}
        onChange={setText}
        multiline
        placeholder="Ask something you want to know"
      />
      <PixelButton
        tone="primary"
        label={submitLabel}
        disabled={text.trim().length === 0 || !wallId}
        onPress={() => onSubmit({ wallId, grade, text: text.trim() })}
      />
    </div>
  );
}
