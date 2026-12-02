/**
 * Visual tokens shared by the generated share cards.
 *
 * Every card is drawn on the light theme so a link looks the same in any
 * chat client, whatever theme the sharer was reading in.
 */

import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Light-theme tokens from globals.css, resolved to sRGB for Satori. */
export const color = {
  paper: "#FBF8EE",
  ink: "#14100B",
  muted: "#7A7262",
  rule: "#DED7C3",
  teal: "#00786F",
  tealSoft: "#96CAC3",
};

/** Inset of the dashed guides from the card's edges. */
export const GUIDE_X = 72;

/** The full-colour mark as a data URI, for `<img>` in Satori. */
export const markSrc = readFile(
  join(process.cwd(), "public/assets/brand/stash-mark-light.svg"),
  "base64",
).then((data) => `data:image/svg+xml;base64,${data}`);
