import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

import { gradeLabel, MAX_GRADE } from "@/game/rules";
import type { Wall } from "@/game/types";
import { holds } from "@/game/walls";
import { cn } from "@/lib/utils";

export const text = {
  h1: "text-[34px] leading-[42px] font-bold",
  h2: "text-[28px] leading-[34px] font-bold",
  h3: "text-[22px] leading-[28px] font-bold",
  small: "text-[13px] leading-[17px] text-muted-foreground",
  body: "text-[15px] leading-[21px]",
};

/** One page of the game: a centred column, wider for the home screen and the Guidebook. */
export function Page({ children, wide }: { children: ReactNode; wide?: boolean }) {
  return (
    <main
      className={cn(
        "mx-auto flex w-full flex-col gap-4 px-5 pt-5 pb-28 sm:pt-6 sm:pb-12",
        wide ? "max-w-5xl" : "max-w-2xl",
      )}
    >
      {children}
    </main>
  );
}

/** A chunky outlined block with a hard pixel shadow, the gym's one material. */
export function PixelBox({
  children,
  className,
  flat,
}: {
  children?: ReactNode;
  className?: string;
  flat?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-md border-2 border-border bg-card",
        !flat && "pixel-shadow mr-1 mb-1",
        className,
      )}
    >
      {children}
    </div>
  );
}

type Tone = "primary" | "card" | "quiet";

/** The pages a button or back link can open. */
type To = "/" | "/guidebook" | "/betabook" | "/bag" | "/set-route" | "/session" | "/wall" | "/word";

function buttonClass(tone: Tone, className?: string) {
  return cn(
    "flex min-h-12 w-full cursor-pointer flex-col items-center justify-center rounded-md border-2 px-4 py-2 text-center transition-transform",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:translate-x-0.5 active:translate-y-0.5",
    "disabled:pointer-events-none disabled:opacity-40",
    tone === "primary" &&
      "pixel-shadow mr-1 mb-1 border-border bg-primary text-primary-foreground hover:brightness-105",
    tone === "card" &&
      "pixel-shadow mr-1 mb-1 border-border bg-card text-foreground hover:bg-muted",
    tone === "quiet" && "border-transparent bg-muted text-foreground hover:border-border",
    className,
  );
}

function ButtonText({
  label,
  detail,
  tone,
}: {
  label: string;
  detail?: string | undefined;
  tone: Tone;
}) {
  return (
    <>
      <span className="font-bold">{label}</span>
      {detail ? (
        <span
          className={cn(
            "text-[13px] leading-[17px]",
            tone === "primary" ? "text-primary-foreground" : "text-muted-foreground",
          )}
        >
          {detail}
        </span>
      ) : null}
    </>
  );
}

type ButtonLook = { label: string; detail?: string | undefined; tone?: Tone; className?: string };

export function PixelButton({
  label,
  detail,
  onPress,
  tone = "card",
  disabled,
  className,
}: ButtonLook & { onPress: () => void; disabled?: boolean | undefined }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onPress}
      className={buttonClass(tone, className)}
    >
      <ButtonText label={label} detail={detail} tone={tone} />
    </button>
  );
}

/** A button that opens another page. */
export function PixelLink({
  label,
  detail,
  tone = "card",
  className,
  to,
}: ButtonLook & { to: To }) {
  return (
    <Link to={to} className={buttonClass(tone, className)}>
      <ButtonText label={label} detail={detail} tone={tone} />
    </Link>
  );
}

export function BackLink({ label, to }: { label: string; to: To }) {
  return (
    <Link
      to={to}
      className="-ml-1 flex min-h-11 items-center gap-1 self-start pr-2 font-bold hover:underline"
    >
      <ChevronLeft className="size-5" aria-hidden />
      {label}
    </Link>
  );
}

/** The grade as a taped tag, in the wall's hold colour. */
export function GradeTag({
  grade,
  wall,
  size = "md",
}: {
  grade: number;
  wall?: Wall | undefined;
  size?: "md" | "lg";
}) {
  return (
    <span
      className={cn(
        "inline-block self-start rounded border-2 border-border px-2 font-bold text-ink",
        size === "lg" ? "text-[28px] leading-[34px]" : "text-[15px] leading-[21px]",
      )}
      style={{ backgroundColor: wall ? holds[wall.hold].color : holds.sloper.color }}
    >
      {gradeLabel(grade)}
    </span>
  );
}

export function HoldImage({ wall, className }: { wall: Wall; className?: string }) {
  return (
    <img
      src={holds[wall.hold].image}
      alt={`${holds[wall.hold].name} hold`}
      loading="lazy"
      className={cn("size-6 object-contain", className)}
    />
  );
}

const fieldClass =
  "w-full rounded-md border-2 border-border bg-input px-3 py-2 text-[17px] leading-[23px] text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function Field({
  label,
  value,
  onChange,
  multiline,
  placeholder,
  readOnly,
}: {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  multiline?: boolean;
  placeholder?: string;
  readOnly?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className={text.small}>{label}</span>
      {multiline ? (
        <textarea
          value={value}
          placeholder={placeholder}
          readOnly={readOnly}
          rows={3}
          onChange={(e) => onChange?.(e.target.value)}
          onFocus={readOnly ? (e) => e.target.select() : undefined}
          className={cn(fieldClass, "min-h-24 resize-none sm:resize-y")}
        />
      ) : (
        <input
          value={value}
          placeholder={placeholder}
          readOnly={readOnly}
          onChange={(e) => onChange?.(e.target.value)}
          className={cn(fieldClass, "min-h-12")}
        />
      )}
    </label>
  );
}

export function GradeStepper({
  value,
  onChange,
}: {
  value: number;
  onChange: (grade: number) => void;
}) {
  const step = (by: number) => onChange(Math.max(0, Math.min(MAX_GRADE, value + by)));
  return (
    <div className="flex items-center gap-3">
      <PixelButton label="-" onPress={() => step(-1)} disabled={value <= 0} className="w-14" />
      <span
        className="min-w-[72px] text-center text-[28px] leading-[34px] font-bold"
        aria-label={`Grade ${gradeLabel(value)}`}
      >
        {gradeLabel(value)}
      </span>
      <PixelButton
        label="+"
        onPress={() => step(1)}
        disabled={value >= MAX_GRADE}
        className="w-14"
      />
    </div>
  );
}

/** One wall chosen from the set, as hold-coloured chips. */
export function WallPicker({
  walls,
  value,
  onChange,
}: {
  walls: Wall[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {walls.map((w) => {
        const selected = w.id === value;
        return (
          <button
            key={w.id}
            type="button"
            aria-pressed={selected}
            aria-label={`${w.name} wall`}
            onClick={() => onChange(w.id)}
            className={cn(
              "flex min-h-11 cursor-pointer items-center gap-2 rounded-md border-2 px-3 text-[15px]",
              selected
                ? "border-border font-bold text-ink"
                : "border-transparent bg-muted hover:border-border",
            )}
            style={selected ? { backgroundColor: holds[w.hold].color } : undefined}
          >
            <HoldImage wall={w} />
            {w.name}
          </button>
        );
      })}
    </div>
  );
}
