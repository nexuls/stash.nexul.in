# Share images

Every page has an Open Graph image, the preview shown when a link is pasted into
a chat, an issue or a social post. Nothing needs to be drawn or registered by
hand: the images are generated from content at build time. The reasoning is
recorded in [ADR-0009](../architecture/decisions/0009-generated-share-images.md).

## Which page gets which card

| Page | Image URL | Source |
| --- | --- | --- |
| `/` | `/opengraph-image` | `app/opengraph-image.tsx`, drawn by `lib/og/site-card.tsx` |
| `/stash/<path>` (entry or category) | `/og/<path>` | `app/og/[...slug]/route.tsx`, drawn by `lib/og/entry-card.tsx` |

Both are 1200×630 PNGs, prerendered by `bun run build`. Next.js emits the
`og:image` and `twitter:image` tags (with type, size and alt) itself.

## What an entry card shows

Everything on an entry card comes from the entry, so a note's own metadata is
how you shape its card:

- **Category trail**, e.g. `react / layout`, from the entry's directory path.
- **Title**, from frontmatter `title` or the opening heading. It is set at one
  of four sizes by length and clamped to three lines. Titles under about 55
  characters look best.
- **Summary**, from frontmatter `description` or the first paragraph, clamped to
  two lines, about 110 characters. A longer one is cut with an ellipsis, and the
  derived default (the first paragraph, up to about 180 characters) usually is.
  Set `description` when the card matters.
- **Reading time** and the `updated` (or `date`) value, formatted as
  `Dec 2, 2026`.
- **Tags**, the first three, in teal.

A category page (a `home` entry) shows `category · N notes` in place of the
reading time, date and tags.

## What the root card shows

The brand, a one-line description, a fixed index of what the archive keeps, and
in the footer the note count and last-updated date. Platforms cache previews for
weeks, so keep this card to text that does not change: do not add per-domain
counts, recent notes or anything else that goes stale with each new note.

## Previewing locally

With `bun run dev` running, open the image URLs directly:

```text
http://localhost:3000/opengraph-image
http://localhost:3000/og/react/layout/sticky-columns
http://localhost:3000/og/react
```

An image is regenerated on each request in development, so a reload shows an
edit to the card or the note. A path with no entry returns 404.

## Changing the design

- **Shared tokens** (colours, guide inset, the mark) live in `lib/og/theme.ts`.
  They mirror the light theme in `app/globals.css`, converted to hex, since
  Satori does not read CSS variables or `oklch()`.
- **Fonts** are loaded by `lib/og/fonts.ts` from TTF files in
  `public/assets/fonts/`. Satori cannot read WOFF2. To use another weight,
  vendor its TTF there and register it in that file.
- **Layout** is plain JSX with inline styles, under Satori's subset of CSS:
  flexbox only, and every element with more than one child needs
  `display: flex`. Text is clamped with `lineClamp`, not measured to fit. Check
  the longest title in the archive after changing sizes.

Change cards rarely. A changed design reaches existing links only as each
platform re-scrapes them.

## Refreshing a cached preview

After a deploy, a platform may keep showing the old image. Most offer a tool to
re-scrape a URL, for example the Facebook Sharing Debugger, LinkedIn Post
Inspector or opengraph.xyz; Slack and Discord refresh on their own after some
hours. The root image URL carries a hash of its source file
(`/opengraph-image?<hash>`), so editing that file gives it a new URL, but a new
note does not. Entry image URLs never change, so an edited note relies on the
platform re-scraping.
