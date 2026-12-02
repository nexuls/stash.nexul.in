/**
 * Font files for generated Open Graph images.
 *
 * Satori, the renderer behind `next/og`, reads TrueType or OpenType data only,
 * so the WOFF2 files `next/font` serves to browsers cannot be reused here. The
 * same families are vendored as TTF under `public/assets/fonts/` instead: Exo 2
 * for display type, as on the site's headings, and JetBrains Mono for the
 * metadata line.
 *
 * Notable: Read once per process and shared by every image the build renders.
 */

import { readFile } from "node:fs/promises";
import { join } from "node:path";

const fontsDir = join(process.cwd(), "public/assets/fonts");

type OgFont = {
  name: string;
  data: Buffer;
  weight: 400 | 500 | 600;
  style: "normal";
};

let cached: Promise<OgFont[]> | undefined;

async function load(
  name: string,
  file: string,
  weight: OgFont["weight"],
): Promise<OgFont> {
  return {
    name,
    data: await readFile(join(fontsDir, file)),
    weight,
    style: "normal",
  };
}

export function loadOgFonts(): Promise<OgFont[]> {
  cached ??= Promise.all([
    load("Exo 2", "Exo2/Exo2-Regular.ttf", 400),
    load("Exo 2", "Exo2/Exo2-Medium.ttf", 500),
    load("Exo 2", "Exo2/Exo2-SemiBold.ttf", 600),
    load(
      "JetBrains Mono",
      "JetBrainsMonoNerdPropo/JetBrainsMonoNerdFontPropo-Regular.ttf",
      400,
    ),
    load(
      "JetBrains Mono",
      "JetBrainsMonoNerdPropo/JetBrainsMonoNerdFontPropo-Medium.ttf",
      500,
    ),
  ]);
  return cached;
}
