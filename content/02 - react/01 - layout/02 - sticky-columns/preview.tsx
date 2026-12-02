"use client";

/**
 * Demos for the sticky columns, rendered by `<ComponentPreview>` in
 * README.mdx. The preview frame scrolls its own box, so that box is the
 * viewport the columns pin against; the header inside it is sticky, which
 * is what the `top` inset makes room for.
 */

import React from "react";
import { cn } from "@/lib/utils";
import { StickyColumn, StickyColumns } from "./sticky-columns";

const HEADER = 44;
const GAP = 12;

/** Grey bars standing in for text, with a ragged last line. */
function Lines({ count, className }: { count: number; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {Array.from({ length: count }, (_, index) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder rows.
          key={index}
          className="h-2 rounded-full bg-muted-foreground/15"
          style={{ width: index === count - 1 ? "60%" : "100%" }}
        />
      ))}
    </div>
  );
}

function Card({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-lg border bg-card p-3 text-card-foreground",
        className,
      )}
    >
      <h3 className="mb-2.5 text-xs font-medium">{title}</h3>
      {children}
    </section>
  );
}

/** Taller than the preview, so it has to travel before it can pin. */
function Sidebar() {
  return (
    <div className="space-y-3">
      <Card title="Profile">
        <div className="mb-3 flex items-center gap-2.5">
          <div className="size-9 shrink-0 rounded-full bg-muted-foreground/20" />
          <Lines count={2} className="flex-1" />
        </div>
        <Lines count={3} />
      </Card>
      <Card title="Photos">
        <div className="grid grid-cols-3 gap-1.5">
          {Array.from({ length: 9 }, (_, index) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder tiles.
              key={index}
              className="aspect-square rounded bg-muted-foreground/15"
            />
          ))}
        </div>
      </Card>
      <Card title="Friends">
        <ul className="space-y-2.5">
          {Array.from({ length: 8 }, (_, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder rows.
            <li key={index} className="flex items-center gap-2">
              <div className="size-6 shrink-0 rounded-full bg-muted-foreground/20" />
              <Lines count={1} className="flex-1" />
            </li>
          ))}
        </ul>
      </Card>
      <Card title="End of sidebar" className="border-primary/40">
        <p className="text-xs text-muted-foreground">
          If you can read this, the bottom of the sidebar is reachable.
        </p>
      </Card>
    </div>
  );
}

/** The long column that sets the row's height. */
function Feed() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 12 }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder posts.
        <Card key={index} title={`Post ${index + 1}`}>
          <Lines count={2 + (index % 3)} className="mb-3" />
          {index % 2 === 0 && (
            <div className="h-28 rounded bg-muted-foreground/10" />
          )}
        </Card>
      ))}
    </div>
  );
}

/** Short enough to pin whole, which is plain sticky. */
function Contents() {
  return (
    <Card title="On this page">
      <ul className="space-y-2">
        {["Overview", "Photos", "Friends", "Posts"].map((item) => (
          <li key={item} className="text-xs text-muted-foreground">
            {item}
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Shell({
  title,
  toggle = true,
  children,
}: {
  title: string;
  /** Offer to shade the spacers; meaningless without any. */
  toggle?: boolean;
  children: (showSpacers: boolean) => React.ReactNode;
}) {
  const [showSpacers, setShowSpacers] = React.useState(false);

  return (
    <div className="min-h-full bg-muted/30">
      <header
        className="sticky top-0 z-10 flex items-center justify-between border-b bg-background/90 px-4 backdrop-blur"
        style={{ height: HEADER }}
      >
        <span className="text-sm font-medium">{title}</span>
        {toggle && (
          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={showSpacers}
              onChange={(event) => setShowSpacers(event.target.checked)}
            />
            Show spacers
          </label>
        )}
      </header>
      <div className="h-24 border-b bg-muted/50" aria-hidden />
      {children(showSpacers)}
      <footer className="border-t px-4 py-10 text-center text-xs text-muted-foreground">
        Below the columns. Pinned columns let go here.
      </footer>
    </div>
  );
}

const spacerStyles =
  "[&_[data-slot=sticky-column-spacer]]:bg-[repeating-linear-gradient(45deg,var(--color-primary)_0_1px,transparent_1px_8px)] [&_[data-slot=sticky-column-spacer]]:opacity-40";

export function Preview() {
  return (
    <Shell title="Sticky columns">
      {(showSpacers) => (
        <StickyColumns
          top={HEADER + GAP}
          bottom={GAP}
          className={cn(
            "grid grid-cols-[180px_minmax(0,1fr)_140px] gap-3 p-3",
            showSpacers && spacerStyles,
          )}
        >
          <StickyColumn>
            <Sidebar />
          </StickyColumn>
          <StickyColumn>
            <Feed />
          </StickyColumn>
          <StickyColumn>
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
        <div className="grid grid-cols-[180px_minmax(0,1fr)_140px] items-start gap-3 p-3">
          <div className="sticky" style={{ top: HEADER + GAP }}>
            <Sidebar />
          </div>
          <Feed />
          <div className="sticky" style={{ top: HEADER + GAP }}>
            <Contents />
          </div>
        </div>
      )}
    </Shell>
  );
}
