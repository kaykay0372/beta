import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Field, Page, PixelBox, PixelButton, text } from "@/components/game/ui";
import { pageHead } from "@/game/head";
import { rulebook } from "@/game/rulebook";
import { parseBackup } from "@/game/rules";
import { exportGame, updateGame, useGame } from "@/game/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/bag")({
  head: () =>
    pageHead(
      "Chalk Bag | Beta",
      "The full rulebook, and a backup of your Guidebook, Beta Book and sessions.",
    ),
  component: Bag,
});

function download(textToSave: string) {
  const url = URL.createObjectURL(new Blob([textToSave], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `beta-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

function Bag() {
  const data = useGame();
  const [open, setOpen] = useState<string | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  const [pasted, setPasted] = useState("");
  const [confirming, setConfirming] = useState(false);
  const backup = pasted.trim() ? parseBackup(pasted) : null;

  return (
    <Page>
      <h1 className={text.h1}>Chalk Bag</h1>

      <h2 className={text.h3}>Rulebook</h2>
      <PixelBox className="overflow-hidden">
        {rulebook.map((section, i) => {
          const isOpen = open === section.title;
          return (
            <div key={section.title} className={i > 0 ? "border-t-2 border-border" : undefined}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : section.title)}
                className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 px-4 text-left font-bold hover:bg-muted"
              >
                {section.title}
                {isOpen ? (
                  <ChevronUp className="size-5 shrink-0" aria-hidden />
                ) : (
                  <ChevronDown className="size-5 shrink-0" aria-hidden />
                )}
              </button>
              {isOpen ? (
                <div className="flex flex-col gap-2 px-4 pt-1 pb-4">
                  {section.lines.map((line) => (
                    <p key={line} className={text.body}>
                      {line}
                    </p>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </PixelBox>

      <h2 className={cn(text.h3, "pt-4")}>Keep it safe</h2>
      <p className="text-muted-foreground">
        Your Guidebook, Beta Book and sessions are saved in this browser, on this device only. A
        backup is a copy you keep somewhere else, and the way to carry your game to another device
        or browser.
      </p>
      <PixelButton
        tone="primary"
        label="Save a backup"
        detail={`${data.problems.length} problems, ${data.words.length} words, ${data.history.length} sessions`}
        onPress={() => {
          const saved = exportGame();
          download(saved);
          setShown(saved);
        }}
      />
      {shown ? (
        <>
          <Field
            label="Your backup was downloaded as a file. You can also copy it from here."
            value={shown}
            multiline
            readOnly
          />
          <PixelButton
            label="Copy the backup"
            onPress={() => {
              navigator.clipboard.writeText(shown).then(
                () => toast("Backup copied"),
                () => toast("Could not copy. Select the text above and copy it yourself."),
              );
            }}
          />
        </>
      ) : null}

      <Field
        label="Bring a backup back: paste it here"
        value={pasted}
        multiline
        onChange={(t) => {
          setPasted(t);
          setConfirming(false);
        }}
      />
      <label className={cn(text.small, "flex flex-col gap-1")}>
        Or choose the backup file you saved
        <input
          type="file"
          accept="application/json,.json,text/plain"
          className="text-[15px] text-foreground file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-md file:border-2 file:border-solid file:border-border file:bg-card file:px-3 file:font-bold file:text-foreground"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            void file.text().then((t) => {
              setPasted(t);
              setConfirming(false);
            });
          }}
        />
      </label>
      {pasted.trim() && !backup ? (
        <p className="text-destructive">
          That is not a Beta backup. Use the whole text or file you saved.
        </p>
      ) : null}
      {backup && !confirming ? (
        <PixelButton
          label="Restore this backup"
          detail={`${backup.problems.length} problems, ${backup.words.length} words`}
          onPress={() => setConfirming(true)}
        />
      ) : null}
      {backup && confirming ? (
        <div className="flex flex-col gap-3">
          <p>This replaces everything saved in this browser with the backup.</p>
          <div className="grid grid-cols-2 gap-3">
            <PixelButton label="Keep mine" onPress={() => setConfirming(false)} />
            <PixelButton
              tone="primary"
              label="Replace"
              onPress={() => {
                updateGame(() => backup);
                setPasted("");
                setConfirming(false);
                toast("Backup restored");
              }}
            />
          </div>
        </div>
      ) : null}
    </Page>
  );
}
