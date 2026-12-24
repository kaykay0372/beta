import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { RouteForm } from "@/components/game/RouteForm";
import { BackLink, Page, PixelButton, text } from "@/components/game/ui";
import { pageHead } from "@/game/head";
import { newId } from "@/game/rules";
import { updateGame, useGame } from "@/game/store";

export const Route = createFileRoute("/problem")({
  validateSearch: (search: Record<string, unknown>): { id?: string } =>
    typeof search["id"] === "string" ? { id: search["id"] } : {},
  head: () =>
    pageHead(
      "Set a problem | Beta",
      "Write a new problem for the Guidebook, or change one that is already there.",
    ),
  component: ProblemScreen,
});

function ProblemScreen() {
  const { id } = Route.useSearch();
  const data = useGame();
  const navigate = useNavigate();
  const problem = id ? data.problems.find((p) => p.id === id) : undefined;
  const inPlay = !!problem && !!data.session?.hand.includes(problem.id);
  const back = () => void navigate({ to: "/guidebook" });

  return (
    <Page>
      <BackLink label="Guidebook" to="/guidebook" />
      <h1 className={text.h2}>{problem ? "Change this problem" : "Set a problem"}</h1>
      <RouteForm
        key={problem?.id ?? "new"}
        walls={data.walls}
        initial={problem}
        submitLabel={problem ? "Save" : "Add to the Guidebook"}
        onSubmit={(route) => {
          updateGame((d) =>
            problem
              ? {
                  ...d,
                  problems: d.problems.map((p) => (p.id === problem.id ? { ...p, ...route } : p)),
                }
              : {
                  ...d,
                  problems: [
                    ...d.problems,
                    { id: newId("p"), ...route, sends: [], dynos: 0, retired: false },
                  ],
                },
          );
          back();
        }}
      />
      {problem ? (
        <>
          <p className="text-muted-foreground">
            {problem.dynos > 0 ? `Passed with Dyno ${problem.dynos} of 3 times. ` : ""}
            {problem.retired
              ? "Retired: it is not dealt in sessions."
              : "If you disagree on a grade, use the higher one."}
          </p>
          <PixelButton
            label={problem.retired ? "Bring it back" : "Retire it"}
            disabled={inPlay}
            onPress={() => {
              updateGame((d) => ({
                ...d,
                problems: d.problems.map((p) =>
                  p.id === problem.id
                    ? { ...p, retired: !p.retired, dynos: p.retired ? 0 : p.dynos }
                    : p,
                ),
              }));
              back();
            }}
          />
          <PixelButton
            tone="quiet"
            label="Remove from the Guidebook"
            detail={inPlay ? "It is in play this session" : undefined}
            disabled={inPlay}
            onPress={() => {
              const before = data.problems;
              updateGame((d) => ({
                ...d,
                problems: d.problems.filter((p) => p.id !== problem.id),
              }));
              back();
              toast("Problem removed", {
                action: {
                  label: "Undo",
                  onClick: () => updateGame((d) => ({ ...d, problems: before })),
                },
              });
            }}
          />
        </>
      ) : null}
    </Page>
  );
}
