import type { ReactNode } from "react";

import { gradeLabel } from "@/game/rules";
import type { Problem, Wall } from "@/game/types";
import { holds, shortDate } from "@/game/walls";
import { cn } from "@/lib/utils";

import { GradeTag, HoldImage } from "./ui";

type Props = {
  problem: Problem;
  wall: Wall;
  /** True shows the problem; false shows the wall and grade only. */
  faceUp: boolean;
  onPress?: (() => void) | undefined;
  large?: boolean;
  dimmed?: boolean;
  className?: string;
};

const side =
  "absolute top-0 right-1 bottom-1 left-0 flex flex-col justify-between overflow-hidden rounded-md border-2 border-border pixel-shadow [backface-visibility:hidden]";

/** A two-sided problem card: the wall's hold and the grade on its back, the question on its face. */
export function ProblemCard({ problem, wall, faceUp, onPress, large, dimmed, className }: Props) {
  const sent = problem.sends.length > 0;
  const last = problem.sends[problem.sends.length - 1];
  const label = faceUp
    ? `${gradeLabel(problem.grade)}, ${wall.name}. ${problem.text}`
    : `${gradeLabel(problem.grade)}, ${wall.name} wall, face down${sent ? ", sent" : ""}${problem.retired ? ", retired" : ""}`;

  const sides: ReactNode = (
    <span
      className="absolute inset-0 block transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none"
      style={{ transform: faceUp ? "rotateY(180deg)" : "rotateY(0deg)" }}
    >
      <span
        className={cn(side, "p-2 text-ink")}
        style={{ backgroundColor: holds[wall.hold].color }}
        aria-hidden={faceUp}
      >
        <span className="flex items-start justify-between">
          <span
            className={cn(
              "font-bold",
              large ? "text-[34px] leading-[40px]" : "text-[22px] leading-[28px]",
            )}
          >
            {gradeLabel(problem.grade)}
          </span>
          {problem.retired ? <Stamp text="OUT" /> : sent ? <Stamp text="SENT" /> : null}
        </span>
        <span className="flex justify-center">
          <HoldImage wall={wall} className="size-auto w-1/2" />
        </span>
        <span className="line-clamp-2 text-[13px] leading-[17px]">{wall.name}</span>
      </span>
      <span
        className={cn(
          side,
          "bg-card text-foreground [transform:rotateY(180deg)]",
          large ? "p-4" : "p-2",
        )}
        aria-hidden={!faceUp}
      >
        <span className="flex items-center justify-between">
          <GradeTag grade={problem.grade} wall={wall} />
          <HoldImage wall={wall} className={large ? "size-8" : "size-6"} />
        </span>
        <span
          className={
            large
              ? "text-[22px] leading-[28px] font-bold"
              : "line-clamp-[8] text-[15px] leading-[19px]"
          }
        >
          {problem.text}
        </span>
        <span className="line-clamp-2 text-[13px] leading-[17px] text-muted-foreground">
          {last
            ? `Sent ${shortDate(last.date)}${last.by ? ` by ${last.by}` : ""}`
            : problem.retired
              ? "Retired"
              : "Unsent"}
        </span>
      </span>
    </span>
  );

  const shape = cn(
    "relative block aspect-[5/7] w-full text-left [perspective:900px]",
    dimmed && "opacity-45",
    className,
  );
  if (!onPress) {
    return (
      <div role="img" aria-label={label} className={shape}>
        {sides}
      </div>
    );
  }
  return (
    <button
      type="button"
      aria-label={label}
      title="Turn the card over"
      onClick={onPress}
      className={cn(
        shape,
        "cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      )}
    >
      {sides}
    </button>
  );
}

function Stamp({ text }: { text: string }) {
  return (
    <span className="rounded border-2 border-ink bg-chalk px-1 text-[11px] leading-[15px] font-bold text-ink">
      {text}
    </span>
  );
}
