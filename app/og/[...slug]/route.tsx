/**
 * Open Graph image for every entry and category page, served at
 * `/og/<entry slug>` (e.g. `/og/react/layout/sticky-columns`).
 *
 * Next.js cannot place an `opengraph-image` file convention below the
 * `/stash/[...slug]` catch-all, since a catch-all must be the last segment of
 * a route, so the image is a route handler of its own and the page links it
 * from `generateMetadata` via `entryOgImage`. Like the content-asset route it
 * is fully prerendered: every slug is rendered to a PNG at build time and
 * anything else is a 404. The layout lives in `lib/og/entry-card.tsx`.
 */

import {
  getAllEntries,
  getAllSlugs,
  getEntryBySlug,
} from "@/lib/content/discovery";
import { renderEntryCard } from "@/lib/og/entry-card";

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  const slugs = await getAllSlugs();
  return slugs.map((slug) => ({ slug }));
}

function formatDate(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string[] }> },
) {
  const { slug } = await params;
  const entry = await getEntryBySlug(slug);

  if (!entry || entry.permalink !== `/stash/${slug.join("/")}`) {
    return new Response("Not found", { status: 404 });
  }

  if (entry.isCategoryIndex) {
    const path = entry.categories.join("/");
    const notes = (await getAllEntries()).filter(
      (candidate) =>
        !candidate.isCategoryIndex &&
        `${candidate.categories.join("/")}/`.startsWith(`${path}/`),
    ).length;

    return renderEntryCard({
      title: entry.title,
      description: entry.description,
      trail: entry.categories.slice(0, -1),
      meta: ["category", `${notes} ${notes === 1 ? "note" : "notes"}`],
    });
  }

  const updated = formatDate(entry.updated || entry.date);

  return renderEntryCard({
    title: entry.title,
    description: entry.description,
    trail: entry.categories,
    meta: [
      `${entry.readingTime.minutes} min read`,
      ...(updated ? [updated] : []),
    ],
    tags: entry.tags,
  });
}
