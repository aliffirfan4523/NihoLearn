// Builds one HTML file that holds the page, the model and the runtime.
// Run: node ml/kana/try/build.mjs <output.html>
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const root = new URL("../../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root));
const output = process.argv[2];
if (!output) throw new Error("Usage: node ml/kana/try/build.mjs <output.html>");

const { outputFiles } = await build({
  entryPoints: [new URL("ml/kana/try/page.ts", root).pathname],
  bundle: true, write: false, minify: true, format: "esm", target: "es2022", charset: "utf8",
  tsconfig: new URL("tsconfig.json", root).pathname,
});
const packed = (path) => gzipSync(read(path), { level: 9 }).toString("base64");
const parts = {
  "/* labels */": JSON.stringify(JSON.parse(read("public/models/kana.json")).labels),
  "/* model */": packed("public/models/kana.onnx"),
  "/* runtime */": packed("node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm"),
  "/* page.ts */": outputFiles[0].text.replaceAll("</script", "<\\/script"),
};
let page = read("ml/kana/try/page.html").toString();
for (const [mark, text] of Object.entries(parts)) page = page.replace(mark, () => text);
writeFileSync(output, page);
console.log(`${output}: ${(page.length / 1e6).toFixed(1)} MB`);
