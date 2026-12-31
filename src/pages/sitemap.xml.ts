import type { APIContext } from "astro";
import { articleUrl, getArticles, getGuides, guideUrl } from "../lib/site";
import { tools } from "../lib/tools";

// Never advertise a lastmod later than the build: posts merged ahead of their date would otherwise
// send future dates to Google.
const buildTime = new Date();
const day = (date: Date) => (date > buildTime ? buildTime : date).toISOString().slice(0, 10);

export async function GET(context: APIContext) {
  const site = context.site!;
  const articles = await getArticles();
  const guides = await getGuides();
  const latest = [...articles, ...guides].map((p) => p.data.updated ?? p.data.date).sort((a, b) => b.getTime() - a.getTime())[0];

  const toolsUpdated = tools.map((t) => t.updated).sort().at(-1);

  const urls: { loc: string; lastmod?: string }[] = [
    { loc: "/", lastmod: latest && day(latest) },
    { loc: "/blog/", lastmod: latest && day(latest) },
    { loc: "/no-contact-app/", lastmod: "2026-12-30" },
    { loc: "/no-contact-tracker/", lastmod: "2026-12-31" },
    { loc: "/tools/", lastmod: toolsUpdated },
    { loc: "/holidays/", lastmod: "2026-11-18" },
    ...guides.map((p) => ({ loc: guideUrl(p), lastmod: day(p.data.updated ?? p.data.date) })),
    ...articles.map((p) => ({ loc: articleUrl(p), lastmod: day(p.data.updated ?? p.data.date) })),
    ...tools.map((t) => ({ loc: t.href, lastmod: t.updated })),
    { loc: "/app-to-stop-texting-your-ex/", lastmod: "2026-12-31" },
    { loc: "/unsent-text-app/", lastmod: "2026-12-31" },
    { loc: "/about/", lastmod: "2026-10-29" },
    { loc: "/privacy/", lastmod: "2026-11-30" },
    { loc: "/terms/", lastmod: "2026-11-30" },
    { loc: "/delete-account/", lastmod: "2026-11-30" },
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url><loc>${new URL(u.loc, site)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`,
  )
  .join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml" } });
}
