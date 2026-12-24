import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { ProblemCard } from "@/components/game/ProblemCard";
import { HoldImage, Page, PixelBox, PixelButton, PixelLink, text } from "@/components/game/ui";
import { pageHead } from "@/game/head";
import { gradeLabel } from "@/game/rules";
import { useGame } from "@/game/store";
import type { Problem } from "@/game/types";
import { fallbackWall, holds } from "@/game/walls";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/guidebook")({
  head: () =>
    pageHead(
      "Guidebook | Beta",
      "Every problem in the game, stacked by grade, face down until you turn it over.",
    ),
  component: Guidebook,
});

function Guidebook() {
  const data = useGame();
  const navigate = useNavigate();
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const [editing, setEditing] = useState(false);
  // Which card is on top of each grade's stack.
  const [top, setTop] = useState<Record<number, number>>({});
  const sent = data.problems.filter((p) => p.sends.length > 0).length;

  const wallOf = (id: string) => data.walls.find((w) => w.id === id) ?? fallbackWall;
  const wallOrder = (id: string) => data.walls.findIndex((w) => w.id === id);
  const countByWall = new Map<string, number>();
  const byGrade = new Map<number, Problem[]>();
  for (const p of data.problems) {
    countByWall.set(p.wallId, (countByWall.get(p.wallId) ?? 0) + 1);
    byGrade.set(p.grade, [...(byGrade.get(p.grade) ?? []), p]);
  }
  // One stack per grade, easiest first; inside a stack the cards follow the order of the suits.
  const stacks = [...byGrade.entries()]
    .sort(([a], [b]) => a - b)
    .map(([grade, cards]) => ({
      grade,
      cards: [...cards].sort((a, b) => wallOrder(a.wallId) - wallOrder(b.wallId)),
    }));

  return (
    <Page wide>
      <h1 className={text.h1}>Guidebook</h1>
      <p className="text-muted-foreground">
        {data.problems.length} problems, {sent} sent.{" "}
        {editing
          ? "Pick a card to regrade, reword, retire or remove it."
          : "Sorted by grade. Pick a card to turn it over."}
      </p>
      <div className="grid max-w-2xl grid-cols-2 gap-3">
        <PixelLink tone="primary" label="Set a problem" to="/problem" />
        <PixelButton
          label={editing ? "Done" : "Change cards"}
          onPress={() => setEditing((e) => !e)}
        />
      </div>

      <section aria-label="Suits" className="flex flex-col gap-2 pt-4">
        <h2 className={text.h3}>Suits</h2>
        <PixelBox className="grid gap-x-5 gap-y-3 p-3 sm:grid-cols-2">
          {data.walls.map((wall) => (
            <div key={wall.id} className="flex min-w-0 items-center gap-3">
              <span
                className="flex size-11 shrink-0 items-center justify-center rounded border-2 border-border"
                style={{ backgroundColor: holds[wall.hold].color }}
              >
                <HoldImage wall={wall} className="size-8" />
              </span>
              <div className="min-w-0">
                <p className="font-bold">
                  {wall.name}{" "}
                  <span className="font-normal text-muted-foreground">
                    ({countByWall.get(wall.id) ?? 0})
                  </span>
                </p>
                <p className={text.small}>{wall.theme}</p>
              </div>
            </div>
          ))}
        </PixelBox>
      </section>

      {stacks.length === 0 ? (
        <p className="pt-4 text-muted-foreground">No problems in the Guidebook yet.</p>
      ) : null}
      <div className="grid grid-cols-2 gap-x-6 gap-y-7 pt-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {stacks.map(({ grade, cards }) => {
          const at = (top[grade] ?? 0) % cards.length;
          const p = cards[at];
          if (!p) return null;
          const wall = wallOf(p.wallId);
          // The next cards in the stack peek out behind the top one, in their own suit's colour.
          const behind = [2, 1]
            .filter((n) => n < cards.length)
            .map((n) => ({ n, card: cards[(at + n) % cards.length] }));
          return (
            <div key={grade} className="flex flex-col gap-2">
              <div className="relative">
                {behind.map(({ n, card }) =>
                  card ? (
                    <span
                      key={n}
                      aria-hidden
                      className={cn(
                        "absolute top-0 right-1 bottom-1 left-0 rounded-md border-2 border-border",
                        n === 2
                          ? "translate-x-3 -translate-y-3"
                          : "translate-x-1.5 -translate-y-1.5",
                        card.retired && "opacity-60",
                      )}
                      style={{ backgroundColor: holds[wallOf(card.wallId).hold].color }}
                    />
                  ) : null,
                )}
                <ProblemCard
                  key={p.id}
                  problem={p}
                  wall={wall}
                  faceUp={!!flipped[p.id]}
                  dimmed={p.retired}
                  onPress={() =>
                    editing
                      ? void navigate({ to: "/problem", search: { id: p.id } })
                      : setFlipped((f) => ({ ...f, [p.id]: !f[p.id] }))
                  }
                />
              </div>
              {cards.length > 1 ? (
                <button
                  type="button"
                  aria-label={`Next ${gradeLabel(grade)} card, showing ${at + 1} of ${cards.length}`}
                  onClick={() => setTop((t) => ({ ...t, [grade]: at + 1 }))}
                  className="mr-1 flex min-h-9 cursor-pointer items-center justify-between rounded-md border-2 border-border bg-card px-2 text-[13px] leading-[17px] font-bold hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span>
                    {at + 1} of {cards.length}
                  </span>
                  <span>Next card</span>
                </button>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="max-w-2xl pt-6">
        <PixelLink label="Add a wall" detail="Once three problems fit nowhere else" to="/wall" />
      </div>
    </Page>
  );
}
