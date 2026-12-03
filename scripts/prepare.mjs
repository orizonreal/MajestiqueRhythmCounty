import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, resolve } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const deploy = process.argv.includes("--deploy");
const output = deploy ? resolve(root, "dist") : root;
const source = await readFile(join(root, "js", "main.js"), "utf8");
const page = await readFile(join(root, "index.html"), "utf8");
const config = (key) => source.match(new RegExp('^const ' + key + ' = "([^"]*)";', "m"))?.[1] ?? "";
const escape = (value) => value.replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);

async function collectAssets(directory, relative = "/assets") {
  const entries = await readdir(directory, { withFileTypes: true });
  const assets = [];
  for (const entry of entries) {
    const path = relative + "/" + entry.name;
    if (entry.isDirectory()) {
      assets.push(...await collectAssets(join(directory, entry.name), path));
    } else if (entry.isFile() && /\.(avif|webp|png|jpe?g|ico|mp4)$/i.test(entry.name)) {
      assets.push(path);
    }
  }
  return assets.sort();
}

let canonical = "";
const domain = config("DOMAIN");
if (domain && !domain.startsWith("[[")) {
  const url = new URL(domain);
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error("DOMAIN must be the public website URL.");
  }
  canonical = url.href;
}

const assets = await collectAssets(join(root, "assets"));
if (deploy) {
  await mkdir(output, { recursive: true });
  for (const folder of ["assets", "css", "js"]) {
    await cp(join(root, folder), join(output, folder), { recursive: true, force: true });
  }
}
await writeFile(join(output, "assets", "manifest.js"), "window.rhythmAssets = " + JSON.stringify(assets) + ";\n");

const meta = [];
if (canonical) {
  meta.push('<link rel="canonical" href="' + escape(canonical) + '">');
  meta.push('<meta property="og:url" content="' + escape(canonical) + '">');
}
if (assets.includes("/assets/og.jpg")) {
  const path = canonical ? new URL("/assets/og.jpg", canonical).href : "/assets/og.jpg";
  meta.push('<meta property="og:image" content="' + escape(path) + '">');
  meta.push('<meta property="og:image:width" content="1200">');
  meta.push('<meta property="og:image:height" content="630">');
  meta.push('<meta name="twitter:image" content="' + escape(path) + '">');
}
for (const [rel, path] of [
  ["icon", "/assets/favicon.ico"],
  ["icon", "/assets/favicon-32.png"],
  ["apple-touch-icon", "/assets/apple-touch-icon.png"],
]) {
  if (assets.includes(path)) meta.push('<link rel="' + rel + '" href="' + path + '">');
}
if (!meta.some((entry) => entry.includes('rel="icon"')) && assets.includes("/assets/logo-rhythm-county.png")) {
  meta.push('<link rel="icon" href="/assets/logo-rhythm-county.png">');
}
if (!meta.some((entry) => entry.includes('rel="icon"'))) meta.push('<link rel="icon" href="data:,">');

const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  (canonical ? '<url><loc>' + escape(canonical) + '</loc></url>' : '') + '</urlset>\n';
const robots = "User-agent: *\nAllow: /\n" +
  (canonical ? "Sitemap: " + new URL("/sitemap.xml", canonical).href + "\n" : "");

const gtm = config("GTM_ID");
const tag = /^GTM-[A-Z0-9]{4,}$/.test(gtm) && gtm !== "GTM-XXXXXXX"
  ? '<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=' + gtm +
    '" height="0" width="0" hidden title="Google Tag Manager"></iframe></noscript>'
  : "";
const index = page
  .replace(/<!-- deployment-meta:start -->[\s\S]*?<!-- deployment-meta:end -->/,
    ["<!-- deployment-meta:start -->", ...meta, "<!-- deployment-meta:end -->"].join("\n"))
  .replace(/<!-- gtm:start -->[\s\S]*?<!-- gtm:end -->/,
    ["<!-- gtm:start -->", tag, "<!-- gtm:end -->"].join("\n"))
  .replace(/<script type="application\/ld\+json" id="project-schema">([\s\S]*?)<\/script>/, (_, data) => {
    const schema = JSON.parse(data);
    const [organization, project, offer, faq, breadcrumb] = schema["@graph"];
    const agent = config("AGENT_RERA");
    if (agent && !agent.startsWith("[[")) organization.identifier = agent;
    else delete organization.identifier;
    if (canonical) {
      organization.url = project.url = offer.url = faq.url = breadcrumb.itemListElement[0].item = canonical;
    } else {
      for (const item of [organization, project, offer, faq]) delete item.url;
      delete breadcrumb.itemListElement[0].item;
    }
    const safe = JSON.stringify(schema).replace(/</g, "\\u003c");
    return '<script type="application/ld+json" id="project-schema">' + safe + '</script>';
  });

await Promise.all([
  writeFile(join(output, "index.html"), index),
  writeFile(join(output, "robots.txt"), robots),
  writeFile(join(output, "sitemap.xml"), sitemap),
]);
console.log("Prepared " + assets.length + " supplied visual assets" + (deploy ? " for deployment." : "."));

