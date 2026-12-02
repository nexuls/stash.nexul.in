# ADR-0009: Generated share images

## Status

Accepted.

## Context

A link to Stash is most often met as a preview: in a chat, an issue or a social
post, where the platform shows the page's Open Graph image. Only the site root
had one, a static `app/opengraph-image.png` showing the logo. Every entry and
category page inherited it, so a link to a specific note looked exactly like a
link to the home page and said nothing about what it led to.

Drawing an image per note by hand is the kind of maintenance
[ADR-0001](0001-filesystem-content-source.md) rules out: adding an entry must stay
a matter of creating a directory and writing `README.mdx`. Everything a preview
needs (title, description, category trail, tags, reading time, date) is
already derived by the content loader.

## Decision

**Images are generated from content at build time.** Each card is rendered with
`ImageResponse` from `next/og` (Satori to SVG, then resvg to PNG) and fully
prerendered, so the deployed site serves static PNGs and no request ever runs
the renderer.

**Entry and category images are served by a route handler, not the file
convention.** The natural place, `app/stash/[...slug]/opengraph-image.tsx`, is
rejected by Next.js: a catch-all must be the last segment of a route, and the
convention appends one. The image therefore lives at
`app/og/[...slug]/route.tsx`, answering at `/og/<path>` for the page at
`/stash/<path>`, with `generateStaticParams`, `dynamic = "force-static"` and
`dynamicParams = false`, the same shape as the content-asset route. The page
declares it in `generateMetadata` for both `openGraph.images` and
`twitter.images` through `entryOgImage` (`lib/og/image-url.ts`), which derives
the path from the permalink so a category index (stored in its `home`
directory) gets the image at its category's path.

**The root keeps the file convention.** `app/opengraph-image.tsx` has no
catch-all above it, so it uses `opengraph-image` directly, and Next.js reuses
that image for `twitter:image`.

**Two cards, one frame.** Every card shares the warm paper, the landing page's
dashed guides, a monospaced footer and the teal base rule
(`lib/og/theme.ts`), so links to the site read as one source. The entry card
(`lib/og/entry-card.tsx`) leads with the note: category trail, title, summary,
reading time, date and tags. The site card (`lib/og/site-card.tsx`) leads with
the brand and a short, fixed index of what the archive keeps, so a link to the
front page is told apart from a link to a note.

**The root card carries almost nothing that changes.** Platforms and CDNs cache
a preview long after the page changes, often for weeks, and re-scraping is
manual. The root card therefore shows fixed text plus only the note count and
the last-updated date. An earlier version listed every domain with its note
count, which goes stale with each new note; it was dropped. An entry card
changes only when its own note does, so it shows the note's own metadata
freely.

**Light theme only.** A preview is seen in someone else's client, whatever
theme the sharer was reading in, so cards are drawn once, on the light palette.

**Fonts are vendored as TTF.** Satori reads TrueType or OpenType, not the WOFF2
that `next/font` serves, so Exo 2 (display) is kept as TTF in
`public/assets/fonts/Exo2/` beside the existing JetBrains Mono files, and loaded
once per process by `lib/og/fonts.ts`.

## Consequences

Every new entry gets a preview with no extra work, and its card updates on the
next deploy whenever its title, description, tags or date change.

The build renders one PNG per page, about 70 today. Each takes tens of
milliseconds, which is small against the MDX compile, but it grows with the
archive.

Entry images live at `/og/...` rather than beside their page. Anything that
assumes an `opengraph-image` URL under `/stash/` will not find one; the page's
own `og:image` tag is the reference.

Satori implements a subset of CSS: flexbox only, and every element with more
than one child must declare `display: flex`. Text cannot be measured to fit, so
the entry title steps down through fixed sizes by length and is clamped to three
lines, and the summary to two.

Changing a card's design changes every cached preview only as platforms
re-scrape. Cards should therefore change rarely, and deliberately.
