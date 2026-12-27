// GitHub Pages serves files only. Give every route an app shell with localized metadata.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const site = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(site, "dist");
const docs = join(site, "../../docs");
const origin = "https://blueheartsworkshop.github.io/elastic-timetable";
const base = readFileSync(join(dist, "index.html"), "utf8");
const languages = ["en", "ko"];
const locales = { en: "en_US", ko: "ko_KR" };

const pages = {
  "": {
    // The English home metadata already lives in index.html.
    ko: {
      title: "Elastic Timetable — 멀티뷰 캘린더 및 리소스 스케줄러",
      description:
        "React, Vue 3, Svelte 5, Web Components용 캘린더입니다. 시간표·아젠다·보드·월간 보기, 동시간대 예약에 맞춰 늘어나는 행, WCAG AA 접근성, 런타임 의존성 없는 코어를 제공합니다.",
    },
  },
  "theme-builder": {
    en: {
      title: "Theme builder | Elastic Timetable",
      description: "Customize Elastic Timetable CSS variables, preview light and dark themes, and copy the CSS.",
    },
    ko: {
      title: "테마 빌더 | Elastic Timetable",
      description: "Elastic Timetable의 CSS 변수를 조정하고 라이트·다크 테마를 미리 본 뒤 CSS를 복사하세요.",
    },
  },
};

const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeHtml = (text) => text.replace(/[&<>"']/g, (character) => entities[character]);
const plainText = (markdown) =>
  markdown
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[`*]|~~/g, "")
    .replace(/(^|\W)_([^_\n]+)_(?=\W|$)/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();

function docMetadata(slug, lang) {
  const markdown = readFileSync(join(docs, `${slug}${lang === "ko" ? ".ko" : ""}.md`), "utf8");
  const title = plainText(/^#\s+(.+)$/m.exec(markdown)?.[1] ?? slug);
  const paragraph = markdown
    .split(/\r?\n\s*\r?\n/)
    .map((block) => block.trim())
    .find((block) => block && !/^(?:[#>!`~|]|[-*+]\s|\d+\.\s|\[(?:English|한국어)\]\()/.test(block));
  const text = plainText(paragraph ?? title);
  const description = text.length > 160 ? `${text.slice(0, 159).trimEnd()}…` : text;
  return { title: `${title} | Elastic Timetable`, description };
}

function localizedPath(path, lang) {
  return [lang === "ko" ? "ko" : "", path].filter(Boolean).join("/");
}

function routeUrl(path, lang) {
  const localized = localizedPath(path, lang);
  return localized ? `${origin}/${localized}/` : `${origin}/`;
}

function setAttribute(html, tag, selector, attribute, value) {
  const element = new RegExp(`<${tag}\\b(?=[^>]*\\s${selector})[^>]*>`);
  const target = new RegExp(`(\\s${attribute}=")[^"]*"`);
  return html.replace(element, (match) =>
    match.replace(target, (_attribute, prefix) => `${prefix}${escapeHtml(value)}"`),
  );
}

function renderRoute(path, lang, alternates, metadata) {
  const url = routeUrl(path, lang);
  let html = setAttribute(base, "html", 'lang="en"', "lang", lang);
  html = setAttribute(html, "link", 'rel="canonical"', "href", url);
  for (const [language, href] of Object.entries(alternates)) {
    html = setAttribute(html, "link", `hreflang="${language}"`, "href", href);
  }
  html = setAttribute(html, "meta", 'property="og:url"', "content", url);
  html = setAttribute(html, "meta", 'property="og:locale"', "content", locales[lang]);
  html = setAttribute(html, "meta", 'property="og:locale:alternate"', "content", locales[lang === "ko" ? "en" : "ko"]);
  if (!metadata) return html;

  const { title, description } = metadata;
  html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(title)}</title>`);
  const meta = [
    ['name="description"', description],
    ['property="og:title"', title],
    ['property="og:description"', description],
    ['name="twitter:title"', title],
    ['name="twitter:description"', description],
  ];
  for (const [selector, value] of meta) {
    html = setAttribute(html, "meta", selector, "content", value);
  }
  return html;
}

function sitemapEntry(url, alternates = {}) {
  const links = Object.entries(alternates).map(
    ([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${escapeHtml(href)}" />`,
  );
  return ["  <url>", `    <loc>${escapeHtml(url)}</loc>`, ...links, "  </url>"].join("\n");
}

const slugs = readdirSync(docs)
  .filter((file) => file.endsWith(".md") && !file.endsWith(".ko.md"))
  .map((file) => file.slice(0, -3))
  .sort();
const routes = [...Object.keys(pages), ...slugs.map((slug) => `docs/${slug}`)];
const entries = [];
for (const path of routes) {
  const alternates = { en: routeUrl(path, "en"), ko: routeUrl(path, "ko"), "x-default": routeUrl(path, "en") };
  for (const lang of languages) {
    const metadata = path.startsWith("docs/") ? docMetadata(path.slice(5), lang) : pages[path][lang];
    const directory = join(dist, localizedPath(path, lang));
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, "index.html"), renderRoute(path, lang, alternates, metadata), "utf8");
    entries.push(sitemapEntry(routeUrl(path, lang), alternates));
  }
}

for (const path of ["storybook", "demos/vue", "demos/svelte"]) {
  entries.push(sitemapEntry(routeUrl(path, "en")));
}

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...entries,
  "</urlset>",
  "",
].join("\n");
writeFileSync(join(dist, "sitemap.xml"), sitemap, "utf8");
writeFileSync(join(dist, "404.html"), base, "utf8");
console.log(`prerender-routes: ${routes.length * languages.length} routes + 404.html + sitemap.xml`);
