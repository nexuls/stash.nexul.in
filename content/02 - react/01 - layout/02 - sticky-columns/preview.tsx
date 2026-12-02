"use client";

/**
 * Demos for the sticky columns, rendered by `<ComponentPreview>` in
 * README.mdx. The preview frame scrolls its own box, so that box is the
 * viewport the columns pin against; the app bar inside it is sticky, which
 * is what the `top` inset makes room for.
 *
 * The frame can be dragged narrower or expanded to full screen, so the
 * layout answers to its own width through container queries rather than to
 * the browser window.
 */

import {
  Bell,
  Briefcase,
  CalendarDays,
  MapPin,
  MessageCircle,
  Search,
} from "lucide-react";
import React from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { StickyColumn, StickyColumns } from "./sticky-columns";

export { Mechanism } from "./mechanism";

/** App bar height and the breathing room kept around a pinned column. */
const HEADER = 56;
const GAP = 16;

/**
 * One column when narrow, sidebar and feed from 42rem, and a contents rail
 * from 64rem. Capped and centred so a full-screen frame is not one long
 * stretch of grey.
 */
const page = "mx-auto w-full max-w-6xl px-4 @2xl:px-6";
const grid =
  "grid grid-cols-1 gap-4 @2xl:grid-cols-[15rem_minmax(0,1fr)] @2xl:gap-6 @5xl:grid-cols-[16rem_minmax(0,1fr)_13rem]";

/** Grey bars standing in for text, with a ragged last line. */
function Lines({ count, className }: { count: number; className?: string }) {
  return (
    <div className={cn("space-y-2", className)}>
      {Array.from({ length: count }, (_, index) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder rows.
          key={index}
          className="h-2.5 rounded-full bg-muted-foreground/15"
          style={{ width: index === count - 1 ? "62%" : "100%" }}
        />
      ))}
    </div>
  );
}

function Avatar({ className }: { className?: string }) {
  return (
    <div
      className={cn("shrink-0 rounded-full bg-muted-foreground/20", className)}
    />
  );
}

function Card({
  title,
  meta,
  children,
  className,
}: {
  title: string;
  meta?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-xl border bg-card text-card-foreground shadow-xs",
        className,
      )}
    >
      <header className="flex items-baseline justify-between gap-3 px-4 pt-4 pb-3">
        <h3 className="text-sm font-medium">{title}</h3>
        {meta && (
          <span className="text-xs tabular-nums text-muted-foreground">
            {meta}
          </span>
        )}
      </header>
      <div className="px-4 pb-4">{children}</div>
    </section>
  );
}

/** The sticky bar the `top` inset keeps pinned columns clear of. */
function AppBar({ title }: { title: string }) {
  return (
    <header
      className="sticky top-0 z-50 border-b bg-background/85 backdrop-blur"
      style={{ height: HEADER }}
    >
      <div className={cn(page, "flex h-full items-center gap-4")}>
        <span className="flex shrink-0 items-center gap-2.5 text-sm font-semibold">
          <span
            className="grid size-7 place-items-center rounded-lg bg-foreground text-xs font-bold text-background"
            aria-hidden
          >
            S
          </span>
          {title}
        </span>

        <div className="mx-auto hidden h-9 w-full max-w-xs items-center gap-2 rounded-full bg-muted px-3.5 text-sm text-muted-foreground @xl:flex">
          <Search className="size-4" aria-hidden />
          Search
        </div>

        <div className="ml-auto flex items-center gap-1 @xl:ml-0">
          {[
            { name: "Messages", Icon: MessageCircle },
            { name: "Notifications", Icon: Bell },
          ].map(({ name, Icon }) => (
            <span
              key={name}
              className="grid size-9 place-items-center rounded-full text-muted-foreground"
            >
              <Icon className="size-4" aria-hidden />
            </span>
          ))}
          <Avatar className="ml-1 size-8" />
        </div>
      </div>
    </header>
  );
}

const tabs = ["Posts", "About", "Photos", "Friends", "Groups"];

/** Cover, identity and tabs above the columns. */
function ProfileHeader() {
  return (
    <section className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs">
      <div className="relative h-28 bg-muted @2xl:h-44">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(var(--color-muted-foreground)_1px,transparent_1px)] bg-size-[16px_16px] opacity-25"
        />
      </div>

      <div className="flex flex-col gap-4 px-4 pb-4 relative z-10 @lg:flex-row @lg:items-end @lg:justify-between @2xl:px-6">
        <div className="flex flex-col gap-3 @lg:flex-row @lg:items-end @lg:gap-4">
          <Avatar className="-mt-10 size-20 border-4 border-card bg-muted-foreground/30 @2xl:-mt-12 @2xl:size-28" />
          <div className="@lg:pb-1.5">
            <h2 className="text-lg font-semibold @2xl:text-xl">Jordan Lee</h2>
            <p className="text-sm text-muted-foreground">
              1.2k friends · 48 photos
            </p>
          </div>
        </div>
        <div className="flex gap-2 @lg:pb-1.5">
          <Button size="sm">Follow</Button>
          <Button size="sm" variant="outline">
            Message
          </Button>
        </div>
      </div>

      <nav
        aria-label="Profile sections"
        className="flex gap-1 overflow-x-auto border-t px-2 @2xl:px-4"
      >
        {tabs.map((tab, index) => (
          <span
            key={tab}
            className={cn(
              "-mb-px shrink-0 border-b-2 px-3 py-3 text-sm",
              index === 0
                ? "border-primary font-medium text-foreground"
                : "border-transparent text-muted-foreground",
            )}
          >
            {tab}
          </span>
        ))}
      </nav>
    </section>
  );
}

const details = [
  { icon: Briefcase, width: "70%" },
  { icon: MapPin, width: "55%" },
  { icon: CalendarDays, width: "45%" },
];

/** Taller than the preview, so it has to travel before it can pin. */
function Sidebar() {
  return (
    <div className="space-y-4">
      <Card title="Intro">
        <Lines count={3} className="pb-4" />
        <ul className="space-y-3 border-t pt-4">
          {details.map(({ icon: Icon, width }) => (
            <li key={width} className="flex items-center gap-3">
              <Icon
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden
              />
              <div
                className="h-2.5 rounded-full bg-muted-foreground/15"
                style={{ width }}
              />
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Photos" meta="9">
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 9 }, (_, index) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder tiles.
              key={index}
              className="aspect-square rounded-md bg-muted-foreground/15"
            />
          ))}
        </div>
      </Card>

      <Card title="Friends" meta="10">
        <ul className="space-y-3">
          {Array.from({ length: 10 }, (_, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder rows.
            <li key={index} className="flex items-center gap-3">
              <Avatar className="size-8" />
              <div
                className="h-2.5 rounded-full bg-muted-foreground/15"
                style={{ width: `${45 + ((index * 17) % 40)}%` }}
              />
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Groups" meta="4">
        <ul className="space-y-3">
          {Array.from({ length: 4 }, (_, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder rows.
            <li key={index} className="flex items-center gap-3">
              <div className="size-9 shrink-0 rounded-lg bg-muted-foreground/15" />
              <div className="flex-1 space-y-1.5">
                <div className="h-2.5 w-3/4 rounded-full bg-muted-foreground/20" />
                <div className="h-2 w-1/3 rounded-full bg-muted-foreground/10" />
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <p className="rounded-xl border border-dashed border-primary/40 px-4 py-3 text-sm text-muted-foreground">
        End of the sidebar. Reaching this without scrolling back to the top is
        the point.
      </p>
    </div>
  );
}

function Post({ index }: { index: number }) {
  return (
    <article className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs">
      <header className="flex items-center gap-3 px-4 pt-4 pb-3">
        <Avatar className="size-9" />
        <div className="flex-1">
          <h3 className="text-sm font-medium">Post {index + 1}</h3>
          <p className="text-xs text-muted-foreground">{index + 2} hours ago</p>
        </div>
      </header>
      <Lines count={2 + (index % 3)} className="px-4 pb-4" />
      {index % 2 === 0 && <div className="aspect-video bg-muted" />}
      <footer className="flex gap-2 border-t px-4 py-3">
        {["Like", "Comment", "Share"].map((action) => (
          <span
            key={action}
            className="rounded-md px-2.5 py-1 text-xs text-muted-foreground"
          >
            {action}
          </span>
        ))}
      </footer>
    </article>
  );
}

/** The long column that sets the row's height. */
function Feed() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 12 }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder posts.
        <Post key={index} index={index} />
      ))}
    </div>
  );
}

/** Short enough to pin whole, which is plain sticky. */
function Contents() {
  return (
    <nav aria-label="On this page" className="px-1">
      <h3 className="mb-3 text-sm font-medium">On this page</h3>
      <ul className="space-y-0.5 border-l text-sm">
        {["Intro", "Photos", "Friends", "Groups", "Posts"].map(
          (item, index) => (
            <li
              key={item}
              className={cn(
                "-ml-px border-l py-1 pl-3",
                index === 4
                  ? "border-primary font-medium text-foreground"
                  : "border-transparent text-muted-foreground",
              )}
            >
              {item}
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}

/**
 * Counts scroll events against calibrations, so the claim that the script
 * only runs on a change of direction can be watched rather than taken on
 * trust. Scrolls are caught in the capture phase from whichever element
 * scrolls the page; a calibration is a batch of style writes on the columns,
 * which a MutationObserver delivers once per flip. The numbers go straight
 * into the DOM, once a frame, so the readout never renders React either.
 */
function useScrollStats(
  root: React.RefObject<HTMLElement | null>,
  events: React.RefObject<HTMLElement | null>,
  calibrations: React.RefObject<HTMLElement | null>,
) {
  React.useEffect(() => {
    const node = root.current;
    if (!node) return;

    let scrolls = 0;
    let writes = 0;
    let frame = 0;
    const format = new Intl.NumberFormat();

    const flush = () => {
      frame = 0;
      if (events.current) events.current.textContent = format.format(scrolls);
      if (calibrations.current) {
        calibrations.current.textContent = format.format(writes);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(flush);
    };

    const onScroll = (event: Event) => {
      if (event.target instanceof Node && event.target.contains(node)) {
        scrolls += 1;
        schedule();
      }
    };
    document.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    });

    const mutations = new MutationObserver((records) => {
      const calibrated = records.some(
        (record) =>
          record.target instanceof HTMLElement &&
          record.target.dataset.slot === "sticky-column",
      );
      if (calibrated) {
        writes += 1;
        schedule();
      }
    });
    mutations.observe(node, {
      subtree: true,
      attributes: true,
      attributeFilter: ["style"],
    });

    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true });
      mutations.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [root, events, calibrations]);
}

/**
 * Controls for the demo rather than part of the page in it, so they float
 * over the bottom corner of the frame. A zero-height sticky box at the end
 * of the page pins to the bottom edge for the whole scroll.
 */
function DemoControls({
  root,
  showSpacers,
  onShowSpacersChange,
}: {
  root: React.RefObject<HTMLElement | null>;
  showSpacers: boolean;
  onShowSpacersChange: (checked: boolean) => void;
}) {
  const events = React.useRef<HTMLSpanElement>(null);
  const calibrations = React.useRef<HTMLSpanElement>(null);
  useScrollStats(root, events, calibrations);

  return (
    <div className="pointer-events-none sticky bottom-4 z-20 h-0">
      <div className="absolute right-4 bottom-0 left-4 flex justify-end">
        <div className="pointer-events-auto flex items-center gap-3 rounded-full border bg-background/90 py-1.5 pr-4 pl-4 text-xs shadow-md backdrop-blur">
          <dl className="flex items-center gap-3 tabular-nums">
            <div className="flex gap-1.5">
              <dt className="text-muted-foreground">Scroll events</dt>
              <dd ref={events} className="font-medium">
                0
              </dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="text-muted-foreground">Calibrations</dt>
              <dd ref={calibrations} className="font-medium">
                0
              </dd>
            </div>
          </dl>
          <span className="h-4 w-px bg-border" aria-hidden />
          <Label className="flex cursor-pointer items-center gap-2 font-medium">
            <Switch
              size="sm"
              checked={showSpacers}
              onCheckedChange={onShowSpacersChange}
            />
            Spacers
          </Label>
        </div>
      </div>
    </div>
  );
}

function Shell({
  title,
  toggle = true,
  children,
}: {
  title: string;
  /** Show the demo controls; meaningless without sticky columns. */
  toggle?: boolean;
  children: (showSpacers: boolean) => React.ReactNode;
}) {
  const [showSpacers, setShowSpacers] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);

  return (
    <div ref={root} className="@container min-h-full bg-muted/40">
      <AppBar title={title} />

      <div className={cn(page, "pt-4 @2xl:pt-6")}>
        <ProfileHeader />
      </div>

      <div className={cn(page, "py-4 @2xl:py-6")}>{children(showSpacers)}</div>

      <footer className="border-t">
        <p
          className={cn(
            page,
            "py-12 text-center text-sm text-muted-foreground",
          )}
        >
          Below the columns. Pinned columns let go here.
        </p>
      </footer>

      {toggle && (
        <DemoControls
          root={root}
          showSpacers={showSpacers}
          onShowSpacersChange={setShowSpacers}
        />
      )}
    </div>
  );
}

const spacerStyles =
  "[&_[data-slot=sticky-column-spacer]]:rounded-xl [&_[data-slot=sticky-column-spacer]]:bg-[repeating-linear-gradient(45deg,var(--color-primary)_0_1px,transparent_1px_8px)] [&_[data-slot=sticky-column-spacer]]:opacity-40";

export function Preview() {
  return (
    <Shell title="Sticky columns">
      {(showSpacers) => (
        <StickyColumns
          top={HEADER + GAP}
          bottom={GAP}
          className={cn(grid, showSpacers && spacerStyles)}
        >
          <StickyColumn>
            <Sidebar />
          </StickyColumn>
          <StickyColumn>
            <Feed />
          </StickyColumn>
          <StickyColumn className="hidden @5xl:flex">
            <Contents />
          </StickyColumn>
        </StickyColumns>
      )}
    </Shell>
  );
}

/**
 * The usual sidebar: `position: sticky; top` on the column. Once it pins,
 * nothing below the fold of the sidebar can be reached until the feed runs
 * out.
 */
export function Naive() {
  return (
    <Shell title="Plain sticky" toggle={false}>
      {() => (
        <div className={cn(grid, "items-start")}>
          <div className="sticky" style={{ top: HEADER + GAP }}>
            <Sidebar />
          </div>
          <Feed />
          <div
            className="sticky hidden @5xl:block"
            style={{ top: HEADER + GAP }}
          >
            <Contents />
          </div>
        </div>
      )}
    </Shell>
  );
}
