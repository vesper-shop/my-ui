import { readdirSync, readFileSync } from "node:fs";
import { marked } from "marked";
import type { Plugin } from "vite-plus";

const origin = "https://ui.kawa.ee";
const docsFolder = new URL("../../docs/", import.meta.url);
const files = readdirSync(docsFolder, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".md") && !file.startsWith("zh/"))
  .toSorted();
const uis = files.filter((file) => file.startsWith("ui/")).map((file) => file.slice(3, -3));
const author = {
  "@type": "Person",
  "@id": "https://kawa.ee/#person",
  name: "Pleasure1234",
  url: "https://kawa.ee/",
};

const locales = [
  { lang: "en", folder: "", prefix: "", home: "/", file: "index" },
  { lang: "zh-CN", folder: "zh/", prefix: "/zh", home: "/zh", file: "zh" },
].map(({ lang, folder, prefix, home, file }) => ({
  lang,
  home,
  file,
  docs: files.map((name) => {
    const source = readFileSync(new URL(`${folder}${name}`, docsFolder), "utf8");
    const [heading, summary] = source.split("\n\n");
    return {
      path: `${prefix}/docs/${name.slice(0, -3).toLowerCase()}`,
      title: heading.replace("# ", ""),
      summary: summary.replaceAll("\n", " "),
      source,
    };
  }),
}));

function docLinks(docs: (typeof locales)[number]["docs"]) {
  return docs.map((doc) => `- [${doc.title}](${origin}${doc.path}): ${doc.summary}`).join("\n");
}

function renderPage(
  html: string,
  page: {
    lang: string;
    paths: string[];
    path: string;
    file: string;
    title: string;
    markdown: string;
  },
  summary: string,
  type: string,
) {
  const description = marked
    .parseInline(summary, { async: false })
    .replaceAll(/<[^>]+>/g, "")
    .trim();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": type,
    name: page.title,
    url: `${origin}${page.path}`,
    inLanguage: page.lang,
    author,
    isPartOf: { "@type": "WebSite", name: "my-ui", url: `${origin}/` },
  };
  const head = [
    `<link rel="canonical" href="${origin}${page.path}" />`,
    ...page.paths.map(
      (path, index) =>
        `<link rel="alternate" hreflang="${locales[index].lang}" href="${origin}${path}" />`,
    ),
    `<link rel="alternate" type="text/markdown" href="${origin}/${page.file}.md" />`,
    `<meta property="og:url" content="${origin}${page.path}" />`,
    `<script type="application/ld+json">${JSON.stringify(structuredData)}</script>`,
  ].join("\n    ");
  return html
    .replace('<html lang="en">', `<html lang="${page.lang}">`)
    .replace(/<title>.*?<\/title>/, () => `<title>${page.title}</title>`)
    .replace(/(property="og:title" content=)"[^"]*"/, (_, name) => `${name}"${page.title}"`)
    .replaceAll(
      /((?:name="description"|property="og:description")\s+content=)"[^"]*"/g,
      (_, name) => `${name}"${description}"`,
    )
    .replace("</head>", () => `  ${head}\n  </head>`)
    .replace(
      '<div id="root"></div>',
      (root) =>
        `<noscript><main>${marked.parse(page.markdown, { async: false })}</main></noscript>\n    ${root}`,
    );
}

/** Writes a readable HTML and Markdown file per route, llms.txt and the sitemap for crawlers without JavaScript. */
export function staticPages(): Plugin {
  return {
    name: "static-pages",
    apply: "build",
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        const index = bundle["index.html"];
        if (index?.type !== "asset" || typeof index.source !== "string") {
          throw new Error("Missing built HTML for the static pages");
        }
        const html = index.source;
        const summary = /name="description"\s+content="([^"]*)"/.exec(html)?.[1];
        if (summary === undefined) throw new Error("Missing the site description");
        const intro = `# my-ui\n\n> ${summary}`;
        const demos = uis.map((ui) => `- [${ui}](${origin}/${ui}/)`).join("\n");
        const emit = (fileName: string, source: string) =>
          this.emitFile({ type: "asset", fileName, source });

        for (const { lang, home, file, docs } of locales) {
          const markdown = `${intro}\n\n${docLinks(docs)}\n\n${demos}\n`;
          const page = renderPage(
            html,
            {
              lang,
              path: home,
              file,
              paths: locales.map((locale) => locale.home),
              title: "my-ui",
              markdown,
            },
            summary,
            "WebSite",
          );
          if (home === "/") index.source = page;
          else emit(`${file}.html`, page);
          emit(`${file}.md`, markdown);
          for (const [position, doc] of docs.entries()) {
            emit(
              `${doc.path.slice(1)}.html`,
              renderPage(
                html,
                {
                  lang,
                  path: doc.path,
                  file: doc.path.slice(1),
                  paths: locales.map((locale) => locale.docs[position].path),
                  title: `${doc.title} — my-ui`,
                  markdown: doc.source,
                },
                doc.summary,
                "TechArticle",
              ),
            );
            emit(`${doc.path.slice(1)}.md`, doc.source);
          }
        }
        emit(
          "404.html",
          html.replace("</head>", '  <meta name="robots" content="noindex" />\n  </head>'),
        );

        const [english, chinese] = locales;
        emit(
          "llms.txt",
          `${intro}\n\nEvery document in full: ${origin}/llms-full.txt\n\n## Documents\n\n${docLinks(english.docs)}\n\n## Demos\n\n${demos}\n\n## Chinese\n\n${docLinks(chinese.docs)}\n`,
        );
        emit("llms-full.txt", `${intro}\n\n${english.docs.map((doc) => doc.source).join("\n")}`);
        const paths = [
          ...locales.flatMap(({ home, docs }) => [home, ...docs.map((doc) => doc.path)]),
          ...uis.map((ui) => `/${ui}/`),
        ];
        emit(
          "sitemap.xml",
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join("\n")}\n</urlset>\n`,
        );
      },
    },
  };
}
