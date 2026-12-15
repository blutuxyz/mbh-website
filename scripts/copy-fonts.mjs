// Copies the self-hosted variable fonts (latin + latin-ext only) into assets/fonts.
import { copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const out = "assets/fonts";
mkdirSync(out, { recursive: true });
const files = [
  ["@fontsource-variable/bodoni-moda", "bodoni-moda-latin-standard-normal.woff2"],
  ["@fontsource-variable/bodoni-moda", "bodoni-moda-latin-ext-standard-normal.woff2"],
  ["@fontsource-variable/bodoni-moda", "bodoni-moda-latin-standard-italic.woff2"],
  ["@fontsource-variable/bodoni-moda", "bodoni-moda-latin-ext-standard-italic.woff2"],
  ["@fontsource-variable/jost", "jost-latin-wght-normal.woff2"],
  ["@fontsource-variable/jost", "jost-latin-ext-wght-normal.woff2"],
];
for (const [pkg, file] of files) {
  copyFileSync(join("node_modules", pkg, "files", file), join(out, file));
}
console.log(`Copied ${files.length} font files to ${out}`);
