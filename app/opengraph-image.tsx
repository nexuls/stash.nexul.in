/**
 * Open Graph image for the landing page (/).
 *
 * The same card as every entry and category page (`lib/og/entry-card.tsx`),
 * carrying the archive's own heading and its size, so a shared link to the
 * site reads as the front of the archive rather than a bare logo.
 */

import { buildArchiveIndex } from "@/lib/content/archive-index";
import { getAllEntries, getCategoryIndexes } from "@/lib/content/discovery";
import { renderEntryCard } from "@/lib/og/entry-card";
import { OG_SIZE } from "@/lib/og/size";
import { siteConfig } from "@/lib/site-config";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = siteConfig.title;

export default async function Image() {
  const [entries, categoryIndexes] = await Promise.all([
    getAllEntries(),
    getCategoryIndexes(),
  ]);
  const index = buildArchiveIndex(entries, categoryIndexes);
  const domains = index.domains.length;

  return renderEntryCard({
    // Matches the landing page's heading and lede.
    title: "An archive of reusable engineering work.",
    description:
      "Problems solved once and written down, kept as plain files so the work stays findable long after it was written.",
    trail: [],
    meta: [
      `${index.noteCount} notes`,
      `${domains} ${domains === 1 ? "category" : "categories"}`,
      ...(index.lastUpdated ? [`updated ${index.lastUpdated}`] : []),
    ],
  });
}
