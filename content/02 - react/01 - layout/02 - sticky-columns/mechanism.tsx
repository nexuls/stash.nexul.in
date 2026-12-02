"use client";

/**
 * An illustration of how a sticky column calibrates, drawn as the whole page
 * at once with the viewport sliding over it. It does not use the component:
 * it simulates the same arithmetic, so every state can be shown side by side
 * with the numbers that produce it.
 *
 * The world is in made-up pixels with no insets: a row 1000 tall, a viewport
 * 340 tall, and a sidebar 520 tall, which is too tall to pin whole.
 */

import { ArrowDown, ArrowUp, Pause, Play } from "lucide-react";
import React from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

const ROW = 1000;
const VIEWPORT = 340;
const CONTENT = 520;
const MAX_SCROLL = ROW - VIEWPORT;

/** A loop that turns around part way, so flips happen mid-travel too. */
const TOUR = [0, MAX_SCROLL, 260, 520, 0];
const SPEED = 240; // world pixels per second
const PAUSE = 600; // milliseconds at each turn

type Direction = "down" | "up";

type Simulation = {
  scroll: number;
  direction: Direction;
  spacer: number;
  flips: number;
  lastFlip: { scroll: number; spacer: number } | null;
};

/**
 * Where sticky would put the content's top edge, measured from the top of
 * its column. Heading down it is held by `top: VIEWPORT - CONTENT`; heading up
 * by `bottom: VIEWPORT - CONTENT`. Either way it rests below the spacer and
 * never leaves the column.
 */
function contentTop({ scroll, direction, spacer }: Simulation) {
  return direction === "down"
    ? Math.min(Math.max(spacer, scroll + VIEWPORT - CONTENT), ROW - CONTENT)
    : Math.max(Math.min(spacer, scroll), 0);
}

function describe({ scroll, direction, spacer }: Simulation) {
  if (direction === "down") {
    const pinned = scroll + VIEWPORT - CONTENT;
    if (pinned <= spacer) return "Travelling with the page";
    if (pinned >= ROW - CONTENT) return "Held at the end of the row";
    return "Pinned by its bottom edge";
  }
  if (scroll >= spacer) return "Travelling with the page";
  if (scroll <= 0) return "Held at the start of the row";
  return "Pinned by its top edge";
}

/** The component's scroll handler, in miniature. */
function reduce(state: Simulation, scroll: number): Simulation {
  const delta = scroll - state.scroll;
  if (delta === 0) return state;

  const direction: Direction = delta > 0 ? "down" : "up";
  if (direction === state.direction) return { ...state, scroll };

  // The flip: the spacer takes up wherever the content is right now.
  const spacer = contentTop(state);
  return {
    scroll,
    direction,
    spacer,
    flips: state.flips + 1,
    lastFlip: { scroll: state.scroll, spacer },
  };
}

const initial: Simulation = {
  scroll: 0,
  direction: "down",
  spacer: 0,
  flips: 0,
  lastFlip: null,
};

const percent = (value: number) => `${(value / ROW) * 100}%`;
const px = (value: number) => `${Math.round(value)}px`;

const hatch =
  "bg-[repeating-linear-gradient(45deg,var(--color-primary)_0_1px,transparent_1px_7px)]";

/**
 * Walks the tour while playing and visible. Each frame moves the scroll a
 * little towards the next stop, then waits at the stop before turning.
 */
function useTour(
  playing: boolean,
  stage: React.RefObject<HTMLElement | null>,
  scrollTo: (scroll: number) => void,
  current: React.RefObject<number>,
) {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [stage]);

  React.useEffect(() => {
    if (!playing || !visible) return;

    // Resume towards whichever stop lies ahead of where the reader left it.
    let stop = TOUR.findIndex((value) => value > current.current);
    if (stop < 0) stop = TOUR.length - 1;
    let waitUntil = 0;
    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const elapsed = Math.min(now - last, 64);
      last = now;
      frame = requestAnimationFrame(step);
      if (now < waitUntil) return;

      const target = TOUR[stop];
      const from = current.current;
      const move = (SPEED * elapsed) / 1000;
      const next =
        Math.abs(target - from) <= move
          ? target
          : from + Math.sign(target - from) * move;
      scrollTo(next);

      if (next === target) {
        stop = (stop + 1) % TOUR.length;
        waitUntil = now + PAUSE;
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [playing, visible, scrollTo, current]);
}

function Legend() {
  const items = [
    {
      label: "Viewport",
      swatch: "border-2 border-primary bg-primary/10",
    },
    { label: "Spacer", swatch: cn("border border-primary/40", hatch) },
    { label: "Content", swatch: "border bg-card shadow-xs" },
    {
      label: "Column",
      swatch: "border border-dashed border-muted-foreground/50",
    },
  ];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
      {items.map(({ label, swatch }) => (
        <li key={label} className="flex items-center gap-1.5">
          <span className={cn("size-3 rounded-sm", swatch)} aria-hidden />
          {label}
        </li>
      ))}
    </ul>
  );
}

function Stage({
  state,
  stageRef,
}: {
  state: Simulation;
  stageRef: React.RefObject<HTMLDivElement | null>;
}) {
  const top = contentTop(state);

  return (
    <div
      ref={stageRef}
      className="relative h-72 px-2 pt-3 pb-1 @xl:h-full"
      role="img"
      aria-label={`Page scrolled to ${px(state.scroll)}. Sidebar content ${describe(state).toLowerCase()}, spacer ${px(state.spacer)}.`}
    >
      <div className="relative h-full">
        {/* The sidebar column: spacer, then the sticky content. */}
        <div className="absolute inset-y-0 left-0 w-[38%] rounded-lg border border-dashed border-muted-foreground/50">
          <div
            className={cn(
              "absolute inset-x-0 top-0 rounded-t-lg border-b border-primary/40",
              hatch,
              "opacity-60",
            )}
            style={{ height: percent(state.spacer) }}
          />
          <div
            className="absolute inset-x-1 flex flex-col gap-1.5 overflow-hidden rounded-md border bg-card p-2 shadow-sm"
            style={{ top: percent(top), height: percent(CONTENT) }}
          >
            <span className="text-[11px] font-medium">Sidebar</span>
            {Array.from({ length: 9 }, (_, index) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder rows.
                key={index}
                className="h-1.5 shrink-0 rounded-full bg-muted-foreground/15"
                style={{ width: index % 3 === 2 ? "60%" : "100%" }}
              />
            ))}
            <div className="mt-auto h-1.5 w-2/5 shrink-0 rounded-full bg-primary/50" />
          </div>
        </div>

        {/* The feed: the long column that sets the row's height. */}
        <div className="absolute inset-y-0 right-0 flex w-[58%] flex-col gap-1.5">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder posts.
              key={index}
              className="flex-1 rounded-md border bg-card/60"
            />
          ))}
        </div>

        {/* The viewport, sliding over the page. */}
        <div
          className="pointer-events-none absolute -inset-x-2 rounded-lg border-2 border-primary bg-primary/[0.07]"
          style={{ top: percent(state.scroll), height: percent(VIEWPORT) }}
        >
          <span className="absolute top-0 left-3 -translate-y-1/2 rounded bg-primary px-1.5 py-px text-[10px] font-medium text-primary-foreground">
            Viewport
          </span>
        </div>
      </div>
    </div>
  );
}

function Readout({
  label,
  children,
  mono,
}: {
  label: string;
  children: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b py-2 last:border-b-0">
      <dt className={cn("text-xs text-muted-foreground", mono && "font-mono")}>
        {label}
      </dt>
      <dd className="text-right text-sm font-medium tabular-nums">
        {children}
      </dd>
    </div>
  );
}

export function Mechanism() {
  const [state, setState] = React.useState(initial);
  const [playing, setPlaying] = React.useState(false);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const current = React.useRef(0);

  const scrollTo = React.useCallback((scroll: number) => {
    current.current = scroll;
    setState((previous) => reduce(previous, scroll));
  }, []);

  // Plays by itself unless the reader would rather nothing moved.
  React.useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useTour(playing, stageRef, scrollTo, current);

  const down = state.direction === "down";
  const pin = px(VIEWPORT - CONTENT);

  return (
    <div className="@container flex h-full flex-col gap-4 p-4">
      <div className="grid min-h-0 flex-1 gap-4 @xl:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="flex min-h-0 flex-col gap-3">
          <Stage state={state} stageRef={stageRef} />
          <Legend />
        </div>

        <div className="flex flex-col gap-3">
          <dl className="rounded-xl border bg-card px-3 py-1">
            <Readout label="Direction">
              <span className="inline-flex items-center gap-1">
                {down ? (
                  <ArrowDown className="size-3.5" aria-hidden />
                ) : (
                  <ArrowUp className="size-3.5" aria-hidden />
                )}
                {down ? "Down" : "Up"}
              </span>
            </Readout>
            <Readout label="Content">
              <span className="text-xs">{describe(state)}</span>
            </Readout>
            <Readout label="--sc-offset" mono>
              {px(state.spacer)}
            </Readout>
            <Readout label="--sc-top" mono>
              {down ? pin : "auto"}
            </Readout>
            <Readout label="--sc-bottom" mono>
              {down ? "auto" : pin}
            </Readout>
            <Readout label="Calibrations">{state.flips}</Readout>
          </dl>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {state.lastFlip
              ? `Last flip at scroll ${px(state.lastFlip.scroll)}: the content sat ${px(state.lastFlip.spacer)} down its column, so that became the spacer.`
              : "Each change of direction measures the content once and moves that distance into the spacer."}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button
          size="sm"
          variant="outline"
          onClick={() => setPlaying((value) => !value)}
          aria-pressed={playing}
        >
          {playing ? (
            <Pause className="size-3.5" aria-hidden />
          ) : (
            <Play className="size-3.5" aria-hidden />
          )}
          {playing ? "Pause" : "Play"}
        </Button>
        <Slider
          aria-label="Scroll position"
          min={0}
          max={MAX_SCROLL}
          step={1}
          value={[state.scroll]}
          onValueChange={(value) => {
            setPlaying(false);
            scrollTo(Array.isArray(value) ? value[0] : (value as number));
          }}
          className="flex-1"
        />
        <span className="w-14 text-right font-mono text-xs tabular-nums text-muted-foreground">
          {px(state.scroll)}
        </span>
      </div>
    </div>
  );
}
