import { useLocalSearchParams, useRouter } from "expo-router";

import { FormScreen } from "@/components/game/FormScreen";
import { RouteForm } from "@/components/game/RouteForm";
import { PixelButton, T } from "@/components/game/ui";
import { useToast } from "@/components/ui/Toast";
import { newId } from "@/lib/game/rules";
import { updateGame, useGame } from "@/lib/game/store";

export default function ProblemScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const data = useGame();
  const router = useRouter();
  const toast = useToast();
  const problem = id ? data.problems.find((p) => p.id === id) : undefined;
  const inPlay = !!problem && data.session?.hand.includes(problem.id);

  return (
    <FormScreen title={problem ? "Change this problem" : "Set a problem"} back="Guidebook">
      <RouteForm
        walls={data.walls}
        initial={problem}
        submitLabel={problem ? "Save" : "Add to the Guidebook"}
        onSubmit={(route) => {
          updateGame((d) =>
            problem
              ? { ...d, problems: d.problems.map((p) => (p.id === problem.id ? { ...p, ...route } : p)) }
              : { ...d, problems: [...d.problems, { id: newId("p"), ...route, sends: [], dynos: 0, retired: false }] },
          );
          router.back();
        }}
      />
      {problem ? (
        <>
          <T className="text-muted-foreground">
            {problem.dynos > 0 ? `Passed with Dyno ${problem.dynos} of 3 times. ` : ""}
            {problem.retired ? "Retired: it is not dealt in sessions." : "If you disagree on a grade, use the higher one."}
          </T>
          <PixelButton
            label={problem.retired ? "Bring it back" : "Retire it"}
            disabled={inPlay}
            onPress={() => {
              updateGame((d) => ({
                ...d,
                problems: d.problems.map((p) => (p.id === problem.id ? { ...p, retired: !p.retired, dynos: p.retired ? 0 : p.dynos } : p)),
              }));
              router.back();
            }}
          />
          <PixelButton
            tone="quiet"
            label="Remove from the Guidebook"
            detail={inPlay ? "It is in play this session" : undefined}
            disabled={inPlay}
            onPress={() => {
              const before = data.problems;
              updateGame((d) => ({ ...d, problems: d.problems.filter((p) => p.id !== problem.id) }));
              router.back();
              toast.show({ message: "Problem removed", action: { label: "Undo", onPress: () => updateGame((d) => ({ ...d, problems: before })) } });
            }}
          />
        </>
      ) : null}
    </FormScreen>
  );
}
