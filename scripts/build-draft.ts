// Builds docs/index.html — one self-contained file (no CDN), served by GitHub Pages:
// inlines styles, data, engine, UI, the Lucide icons used and IBM Plex Sans (base64).
// Run: bun scripts/build-draft.ts
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dir, "..");
const src = (f: string) => readFileSync(join(root, "src/draft", f), "utf8");
// Lucide + fonts come from the immi.de checkout (same versions as immi.de uses).
const NM = process.env.NODE_MODULES ?? join(process.env.HOME!, "Projects/immi-de/node_modules");

const css = src("styles.css");
const js = ["data.js", "engine.js", "ui.js"].map(src).join("\n\n");
let html = src("template.html");

// Icons: collect every icon("name") / data-icon="name" used in template + scripts.
const names = new Set<string>();
// Every quoted kebab-case word that is a Lucide icon file counts (icons are often chosen via variables).
for (const m of (html + js).matchAll(/["'`]([a-z][a-z0-9]*(?:-[a-z0-9]+)*)["'`]/g))
  if (existsSync(join(NM, "lucide-react/dist/esm/icons", `${m[1]}.mjs`))) names.add(m[1]);
const icons: Record<string, string> = {};
for (const n of [...names].sort()) {
  let f = join(NM, "lucide-react/dist/esm/icons", `${n}.mjs`);
  if (!existsSync(f)) throw new Error(`Lucide icon not found: ${n}`);
  // Aliases (e.g. check-circle-2) only re-export another icon file: follow them.
  const alias = readFileSync(f, "utf8").match(/export \{ default \} from '\.\/([a-z0-9-]+)\.mjs'/);
  if (alias) f = join(NM, "lucide-react/dist/esm/icons", `${alias[1]}.mjs`);
  const mod = await import(f);
  icons[n] = (mod.__iconData.node as [string, Record<string, string>][])
    .map(([tag, a]) => `<${tag} ${Object.entries(a).filter(([k]) => k !== "key").map(([k, v]) => `${k}="${v}"`).join(" ")}/>`)
    .join("");
}

const font = (w: number) =>
  readFileSync(join(NM, `@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-${w}-normal.woff2`)).toString("base64");
const fonts = [400, 500, 600, 700]
  .map((w) => `@font-face{font-family:"IBM Plex Sans";font-style:normal;font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${font(w)}) format("woff2")}`)
  .join("\n");

// Replacer functions, not strings: a string replacement would treat "$$" / "$&" in the code as patterns.
html = html
  .replace("/*FONTS*/", () => fonts)
  .replace("/*STYLES*/", () => css)
  .replace("/*ICONS*/", () => `const ICONS=${JSON.stringify(icons)};`)
  .replace("/*SCRIPTS*/", () => js);

mkdirSync(join(root, "docs"), { recursive: true });
const out = join(root, "docs/index.html");
writeFileSync(out, html);
console.log(`Wrote ${out} (${(html.length / 1024).toFixed(0)} KB, ${names.size} icons)`);
