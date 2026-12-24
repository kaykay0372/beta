import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { ProblemCard } from "@/components/game/ProblemCard";
import { HoldImage, Page, PixelButton, PixelLink, text } from "@/components/game/ui";
import { pageHead } from "@/game/head";
import { useGame } from "@/game/store";

export const Route = createFileRoute("/guidebook")({
  head: () =>
    pageHead(
      "Guidebook | Beta",
      "Every problem in the game, wall by wall, face down until you turn it over.",
    ),
  component: Guidebook,
});

function Guidebook() {
  const data = useGame();
  const navigate = useNavigate();
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const [editing, setEditing] = useState(false);
  const sent = data.problems.filter((p) => p.sends.length > 0).length;

  return (
    <Page wide>
      <h1 className={text.h1}>Guidebook</h1>
      <p className="text-muted-foreground">
        {data.problems.length} problems, {sent} sent.{" "}
        {editing
          ? "Pick a card to regrade, reword, retire or remove it."
          : "Pick a card to turn it over."}
      </p>
      <div className="grid max-w-2xl grid-cols-2 gap-3">
        <PixelLink tone="primary" label="Set a problem" to="/problem" />
        <PixelButton
          label={editing ? "Done" : "Change cards"}
          onPress={() => setEditing((e) => !e)}
        />
      </div>

      {data.walls.map((wall) => {
        const problems = data.problems
          .filter((p) => p.wallId === wall.id)
          .sort((a, b) => a.grade - b.grade);
        return (
          <section key={wall.id} className="flex flex-col gap-3 pt-6">
            <div className="flex items-center gap-3">
              <HoldImage wall={wall} className="size-10" />
              <div>
                <h2 className={text.h3}>{wall.name}</h2>
                <p className={text.small}>{wall.theme}</p>
              </div>
            </div>
            {problems.length === 0 ? (
              <p className="text-muted-foreground">No problems on this wall yet.</p>
            ) : null}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {problems.map((p) => (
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
              ))}
            </div>
          </section>
        );
      })}

      <div className="max-w-2xl pt-6">
        <PixelLink label="Add a wall" detail="Once three problems fit nowhere else" to="/wall" />
      </div>
    </Page>
  );
}
