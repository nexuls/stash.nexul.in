"use client";

/**
 * Side-by-side columns that scroll with the page and stay readable from top
 * to bottom, however tall any one of them is.
 *
 * Every column is `position: sticky`, so the browser moves them while
 * scrolling and no script runs per frame. A column taller than the viewport
 * scrolls with the page until its far edge comes into view, then pins there.
 * When the reader turns around, a spacer above the column takes up exactly
 * the distance it had travelled and the pin swaps from `top` to `bottom`, so
 * the column carries on from where it is instead of jumping to an end.
 *
 * JavaScript calibrates, CSS moves. A scroll event costs one number
 * comparison; geometry is read and written only when the scroll direction
 * flips or something resizes.
 */

import React from "react";
import { mergeRefs } from "@/lib/merge-refs";
import { cn } from "@/lib/utils";

type Direction = "up" | "down";

type ColumnHandle = {
  /**
   * Reads the column's geometry and returns the write that re-anchors it.
   * Splitting the two lets a flip read every column before writing any, so
   * the browser lays out once however many columns there are.
   */
  measure: (direction: Direction) => () => void;
  /** Whether the column is taller than the space between the insets. */
  tall: boolean;
};

/**
 * The nearest ancestor that clips overflow, which is the box `sticky`
 * positions against. `null` means the document scrolls.
 */
function findScroller(node: HTMLElement): HTMLElement | null {
  let element = node.parentElement;
  while (
    element &&
    element !== document.body &&
    element !== document.documentElement
  ) {
    if (
      /auto|scroll|overlay|hidden/.test(getComputedStyle(element).overflowY)
    ) {
      return element;
    }
    element = element.parentElement;
  }
  return null;
}

class StickyColumnsController {
  top = 0;
  bottom = 0;
  viewportHeight = 0;

  private columns = new Set<ColumnHandle>();
  private scroller: HTMLElement | null = null;
  private connected = false;
  private visible = false;
  private listening = false;
  private direction: Direction = "down";
  private lastScroll = 0;

  register(column: ColumnHandle) {
    this.columns.add(column);
    this.calibrate([column]);
    return () => {
      this.columns.delete(column);
      this.sync();
    };
  }

  /** Re-anchors the given columns, all of them by default. */
  calibrate(columns: Iterable<ColumnHandle> = this.columns) {
    if (!this.connected) return;
    const writes: (() => void)[] = [];
    for (const column of columns) writes.push(column.measure(this.direction));
    for (const write of writes) write();
    this.sync();
  }

  connect(root: HTMLElement) {
    this.scroller = findScroller(root);
    this.connected = true;
    this.measureViewport();
    this.calibrate();

    const resize = () => {
      this.measureViewport();
      this.calibrate();
    };

    // Columns only need watching while the reader can see them.
    const intersection = new IntersectionObserver(
      ([entry]) => {
        this.visible = entry.isIntersecting;
        this.sync();
      },
      { root: this.scroller },
    );
    intersection.observe(root);

    const scroller = this.scroller;
    const viewport = scroller ? new ResizeObserver(resize) : null;
    if (scroller && viewport) viewport.observe(scroller);
    else window.addEventListener("resize", resize);

    return () => {
      intersection.disconnect();
      if (viewport) viewport.disconnect();
      else window.removeEventListener("resize", resize);
      this.connected = false;
      this.visible = false;
      this.sync();
      this.scroller = null;
    };
  }

  private measureViewport() {
    this.viewportHeight = this.scroller
      ? this.scroller.clientHeight
      : document.documentElement.clientHeight;
  }

  private readScroll() {
    return this.scroller ? this.scroller.scrollTop : window.scrollY;
  }

  /**
   * Holds a scroll listener only while it can matter: connected, on screen,
   * and with at least one column too tall to simply pin to the top.
   */
  private sync() {
    let tall = false;
    for (const column of this.columns) tall ||= column.tall;
    const wanted = this.connected && this.visible && tall;
    if (wanted === this.listening) return;

    this.listening = wanted;
    const target = this.scroller ?? window;
    if (wanted) {
      this.lastScroll = this.readScroll();
      target.addEventListener("scroll", this.onScroll, { passive: true });
    } else {
      target.removeEventListener("scroll", this.onScroll);
    }
  }

  /**
   * Runs on every scroll event, so it reads one number and returns. The work
   * happens only on a change of direction, synchronously, so the new anchor
   * is in place before the next paint.
   */
  private onScroll = () => {
    const scroll = this.readScroll();
    const delta = scroll - this.lastScroll;
    // Sub-pixel jitter from trackpads and zoom is not a change of mind.
    if (Math.abs(delta) < 1) return;
    this.lastScroll = scroll;

    const direction: Direction = delta > 0 ? "down" : "up";
    if (direction === this.direction) return;
    this.direction = direction;
    this.calibrate();
  };
}

const StickyColumnsContext =
  React.createContext<StickyColumnsController | null>(null);

export type StickyColumnsProps = React.ComponentProps<"div"> & {
  /** Space to keep clear above a pinned column, such as a sticky header, in pixels. */
  top?: number;
  /** Space to keep clear below a pinned column, in pixels. */
  bottom?: number;
};

/**
 * Lays out its `StickyColumn` children. It defaults to a flex row; pass grid
 * classes for anything else, but keep the columns stretched to the row's
 * height (`align-items: stretch`, the default), since that height is the
 * room a column has to move in.
 */
export function StickyColumns({
  top = 0,
  bottom = 0,
  className,
  children,
  ref,
  ...props
}: StickyColumnsProps) {
  const [controller] = React.useState(() => new StickyColumnsController());
  const rootRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return controller.connect(root);
  }, [controller]);

  React.useEffect(() => {
    controller.top = top;
    controller.bottom = bottom;
    controller.calibrate();
  }, [controller, top, bottom]);

  return (
    <StickyColumnsContext value={controller}>
      <div
        ref={mergeRefs(rootRef, ref)}
        data-slot="sticky-columns"
        className={cn("flex", className)}
        {...props}
      >
        {children}
      </div>
    </StickyColumnsContext>
  );
}

export type StickyColumnProps = React.ComponentProps<"div"> & {
  /** Classes for the pinned box that holds the children. */
  contentClassName?: string;
};

/**
 * One column. `className` sizes the column in its row; the children sit in
 * a sticky box beneath a spacer that only the script changes.
 */
export function StickyColumn({
  className,
  contentClassName,
  children,
  ref,
  ...props
}: StickyColumnProps) {
  const controller = React.use(StickyColumnsContext);
  if (!controller) {
    throw new Error(
      "<StickyColumn> must be rendered inside <StickyColumns>, which measures the viewport the columns pin against.",
    );
  }

  const columnRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const column = columnRef.current;
    const content = contentRef.current;
    if (!column || !content) return;

    // The last values written, so a calibration that changes nothing writes
    // nothing.
    let written = "";

    const write = (
      offset: number,
      top: number | null,
      bottom: number | null,
    ) => {
      const next = `${offset}|${top}|${bottom}`;
      if (next === written) return;
      written = next;
      column.style.setProperty("--sc-offset", `${offset}px`);
      column.style.setProperty("--sc-top", top === null ? "auto" : `${top}px`);
      column.style.setProperty(
        "--sc-bottom",
        bottom === null ? "auto" : `${bottom}px`,
      );
    };

    const handle: ColumnHandle = {
      tall: false,
      measure(direction) {
        const { viewportHeight, top, bottom } = controller;
        const height = content.offsetHeight;
        handle.tall = height > viewportHeight - top - bottom;

        // Short enough to pin whole: an ordinary sticky column.
        if (!handle.tall) return () => write(0, top, null);

        // Where the content sits now, pin included. As the spacer's height
        // that is also where it sits in flow, so swapping the pin moves
        // nothing. Clamped so the spacer can never make the row taller.
        const offset = Math.min(
          Math.max(
            0,
            content.getBoundingClientRect().top -
              column.getBoundingClientRect().top,
          ),
          Math.max(0, column.clientHeight - height),
        );

        // Down: travel with the page until the bottom edge reaches the
        // bottom inset. Up: until the top edge reaches the top inset. Both
        // insets come out negative, which sticky allows.
        return direction === "down"
          ? () => write(offset, viewportHeight - bottom - height, null)
          : () => write(offset, null, viewportHeight - top - height);
      },
    };

    const unregister = controller.register(handle);
    // The content's own height, and the row's, decide how far it may move.
    const resize = new ResizeObserver(() => controller.calibrate([handle]));
    resize.observe(content);
    resize.observe(column);

    return () => {
      resize.disconnect();
      unregister();
    };
  }, [controller]);

  return (
    <div
      ref={mergeRefs(columnRef, ref)}
      data-slot="sticky-column"
      className={cn("flex min-w-0 flex-col", className)}
      {...props}
    >
      <div
        aria-hidden
        data-slot="sticky-column-spacer"
        className="shrink-0"
        style={{ height: "var(--sc-offset, 0px)", overflowAnchor: "none" }}
      />
      <div
        ref={contentRef}
        data-slot="sticky-column-content"
        className={cn("sticky shrink-0", contentClassName)}
        style={{ top: "var(--sc-top, auto)", bottom: "var(--sc-bottom, auto)" }}
      >
        {children}
      </div>
    </div>
  );
}
