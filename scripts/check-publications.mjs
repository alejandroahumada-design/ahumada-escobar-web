import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(process.argv[2] ?? ".");
const read = (path) => readFileSync(resolve(root, path), "utf8");
const domain = "https://aeabogadosa.com";
const article = /^publicacion-[a-z0-9-]+\.html$/;
const disallow = /(?:^|[\s,:])(?:noindex|none)(?=$|[\s,;])/i;
const index = read("publicaciones.html");
const sitemap = read("sitemap.xml");
const paths = readdirSync(root).filter((path) => article.test(path));
const errors = [];

function attrs(tag) {
  return Object.fromEntries([...tag.matchAll(/([a-z][\w:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+))/gi)]
    .map(([, name, a, b, c]) => [name.toLowerCase(), a ?? b ?? c]));
}

const articleLinks = new Set([...index.matchAll(/href=["'](\/publicacion-[a-z0-9-]+)["']/gi)].map((m) => m[1]));
const urls = [...sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1]);
if (!paths.length) errors.push("No se encontraron publicaciones.");

for (const path of ["publicaciones.html", ...paths]) {
  const route = "/" + path.replace(/\.html$/, "");
  const html = read(path);
  for (const match of html.matchAll(/<meta\b(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi)) {
    const attr = attrs(match[0]);
    if (/^(?:robots|googlebot(?:-news)?|bingbot)$/i.test(attr.name ?? "") && disallow.test(attr.content ?? "")) {
      errors.push(path + ": directiva de indexación no permitida: " + attr.content);
    }
  }
  const canonicals = [...html.matchAll(/<link\b(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi)]
    .map((m) => attrs(m[0])).filter((a) => a.rel?.toLowerCase() === "canonical");
  if (canonicals.length !== 1 || canonicals[0].href !== domain + route) errors.push(path + ": URL canónica incorrecta.");
  if (urls.filter((url) => url === domain + route).length !== 1) errors.push(path + ": debe aparecer una vez en sitemap.xml.");
  if (article.test(path) && !articleLinks.delete(route)) errors.push(path + ": falta el enlace en publicaciones.html.");
}
for (const route of articleLinks) errors.push(route + ": el enlace no tiene un archivo de publicación.");

const exceptions = new Set([
  "/404.html", "/admin/*", "https://ahumada-escobar-web.alejandroahumada.workers.dev/*",
]);
let rule = "";
for (const line of read("_headers").split(/\r?\n/)) {
  if (line && !/^\s|^#/.test(line)) rule = line.trim();
  const match = /^\s*X-Robots-Tag\s*:\s*(.*)$/i.exec(line);
  if (match && disallow.test(match[1]) && !exceptions.has(rule)) {
    errors.push("_headers: X-Robots-Tag excluyente en una ruta no autorizada: " + rule);
  }
}

if (errors.length) {
  console.error("Publicación detenida:\n- " + errors.join("\n- "));
  process.exitCode = 1;
} else {
  console.log(paths.length + " artículos verificados: sin noindex y enlazados desde el directorio y el sitemap.");
}
