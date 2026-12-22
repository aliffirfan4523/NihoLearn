import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";

const here = (name) => new URL(name, import.meta.url);
const output = process.argv[2];
if (!output) throw new Error("Usage: node tests/handwriting/build.mjs <output.html>");

const { outputFiles } = await build({
  entryPoints: [here("page.ts").pathname],
  bundle: true,
  write: false,
  format: "iife",
  target: "es2020",
  charset: "utf8",
});
const page = readFileSync(here("page.html"), "utf8");
writeFileSync(output, page.replace("/* page.ts goes here */", () => outputFiles[0].text));
