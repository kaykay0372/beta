import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { BackLink, Field, Page, PixelButton, text } from "@/components/game/ui";
import { pageHead } from "@/game/head";
import { newId } from "@/game/rules";
import { updateGame } from "@/game/store";
import type { HoldKey } from "@/game/types";
import { holdKeys, holds } from "@/game/walls";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/wall")({
  head: () =>
    pageHead("Add a wall | Beta", "Add a new wall to the Guidebook, with its own theme and hold."),
  component: WallScreen,
});

function WallScreen() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [theme, setTheme] = useState("");
  const [hold, setHold] = useState<HoldKey>("volume");
  return (
    <Page>
      <BackLink label="Guidebook" to="/guidebook" />
      <h1 className={text.h2}>Add a wall</h1>
      <Field label="Wall name" value={name} onChange={setName} placeholder="Balance" />
      <Field
        label="Its theme"
        value={theme}
        onChange={setTheme}
        placeholder="what keeps you steady"
      />
      <div className="flex flex-col gap-2">
        <span className={text.small}>Its hold</span>
        <div className="flex flex-wrap gap-2">
          {holdKeys.map((k) => (
            <button
              key={k}
              type="button"
              aria-label={`${holds[k].name} hold`}
              aria-pressed={hold === k}
              onClick={() => setHold(k)}
              className={cn(
                "flex size-[60px] cursor-pointer items-center justify-center rounded-md border-2",
                hold === k ? "border-border" : "border-transparent bg-muted hover:border-border",
              )}
              style={hold === k ? { backgroundColor: holds[k].color } : undefined}
            >
              <img src={holds[k].image} alt="" className="size-10 object-contain" />
            </button>
          ))}
        </div>
      </div>
      <PixelButton
        tone="primary"
        label="Add the wall"
        disabled={name.trim().length === 0}
        onPress={() => {
          updateGame((d) => ({
            ...d,
            walls: [
              ...d.walls,
              { id: newId("wall"), name: name.trim(), theme: theme.trim(), hold },
            ],
          }));
          void navigate({ to: "/guidebook" });
        }}
      />
    </Page>
  );
}
