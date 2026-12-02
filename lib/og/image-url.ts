/**
 * Where an entry's generated share image is served, and how pages declare it.
 *
 * The image is rendered by `app/og/[...slug]/route.tsx`; keeping its URL here
 * lets the page metadata and the route agree on one path.
 */

import { OG_SIZE } from "@/lib/og/size";

export function entryOgImage(permalink: string, title: string) {
  // Built from the permalink, not the slug: a category index's slug names its
  // `home` directory, while its page (and its image) answer at the category.
  return {
    url: permalink.replace(/^\/stash\//, "/og/"),
    width: OG_SIZE.width,
    height: OG_SIZE.height,
    type: "image/png",
    alt: title,
  };
}
