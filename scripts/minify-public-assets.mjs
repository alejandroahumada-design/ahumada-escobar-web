import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { transform } from "esbuild";

const origin = "https://aeabogadosa.com";
const sitemap = readFileSync("sitemap.xml", "utf8");
const urls = [...sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => new URL(m[1]));
const pages = new Map(), assets = new Map();
const reference = /((?:src|href)="\/)(assets\/[a-z0-9/_-]+\.(?:css|m?js))(?:\?v=[a-z0-9._-]+)?"(?=[\s>])/gi;

for (const url of urls) {
  if (url.origin !== origin || !/^\/[a-z0-9-]*$/.test(url.pathname)) continue;
  const path = url.pathname === "/" ? "index.html" : url.pathname.slice(1) + ".html";
  const html = readFileSync(path, "utf8");
  pages.set(path, html);
  for (const [, , asset] of html.matchAll(reference)) assets.set(asset, null);
}

let originalSize = 0, outputSize = 0, originalGzip = 0, outputGzip = 0;
for (const path of assets.keys()) {
  const original = readFileSync(path, "utf8");
  const { code, warnings } = await transform(original, {
    loader: path.endsWith(".css") ? "css" : "js",
    sourcefile: path, target: "esnext", minifyWhitespace: true,
    legalComments: "inline", charset: "utf8",
  });
  for (const warning of warnings) console.warn(path + ": " + warning.text);
  const output = Buffer.byteLength(code) < Buffer.byteLength(original) ? code : original;
  const version = createHash("sha256").update(output).digest("hex").slice(0, 12);
  assets.set(path, { original, output, version });
  originalSize += Buffer.byteLength(original);
  outputSize += Buffer.byteLength(output);
  originalGzip += gzipSync(original).length;
  outputGzip += gzipSync(output).length;
}
for (const [path, { original, output }] of assets) {
  if (output !== original) writeFileSync(path, output, "utf8");
}
for (const [path, html] of pages) {
  const output = html.replace(reference, (_tag, prefix, asset) => prefix + asset + "?v=" + assets.get(asset).version + '"');
  if (output !== html) writeFileSync(path, output, "utf8");
}
console.log("Recursos públicos: " + assets.size + " | bytes " + originalSize + " -> " + outputSize
  + " | gzip estimado " + originalGzip + " -> " + outputGzip);
