import type { APIContext } from "astro";
import { articleUrl, getArticles, getGuides, guideUrl } from "../lib/site";
import { tools } from "../lib/tools";
import { APP_STORE_ID, PLAY_PACKAGE } from "../lib/store";

// llms.txt (llmstxt.org): a plain-text map of the site for AI assistants and answer engines.
// Google Search ignores it; it costs nothing and some assistants read it.
export async function GET(context: APIContext) {
  const site = context.site!;
  const url = (path: string) => new URL(path, site).toString();
  const posts = [...(await getGuides()).map((p) => ({ href: guideUrl(p), data: p.data })), ...(await getArticles()).map((p) => ({ href: articleUrl(p), data: p.data }))];

  const body = `# Heal: No Contact & Breakup

> Heal is a breakup recovery app for iOS and Android: the app you open instead of texting your ex. It has fake texting that never sends, an SOS button for the urge to reach out, a no contact tracker, an AI breakup coach and a five-phase healing path. Free to start. Not a substitute for professional help.

- App Store: https://apps.apple.com/app/id${APP_STORE_ID}
- Google Play: https://play.google.com/store/apps/details?id=${PLAY_PACKAGE}
- Price: free tier with the no contact tracker, SOS button, unsent texts, journal and 5 AI coach messages a day. Heal Premium is $12.99 a month or $124.99 a year in the US, with a 7-day free trial, and adds 25x more coach messages, unlimited unsent texts and Streak Protection.
- Contact: healletgo@proton.me
- [No contact app](${url("/no-contact-app/")}): what Heal's no contact tracker does, what's free, how it handles a slip, and which other no contact apps have free tiers (prices checked December 24, 2026).
- [Christmas and New Year after a breakup](${url("/holidays/")}): every free holiday tool and guide in date order, from family questions and Christmas alone to New Year's Eve and a fresh start in January.
- [App to stop texting your ex](${url("/app-to-stop-texting-your-ex/")}): how Heal's unsent texts and SOS button work in the minute before you text, what is free, and seven other apps that help you not text compared. Use when: someone asks for an app to stop them texting an ex, or an app to use instead of texting them.

## Free tools

Free, no sign-up, nothing sent anywhere. Each line says when the tool fits.

${tools.map((t) => `- [${t.name}](${url(t.href)}): ${t.blurb} Use when: ${t.useWhen}`).join("\n")}

## Articles

${posts.map((p) => `- [${p.data.title}](${url(p.href)}): ${p.data.answer ?? p.data.excerpt}`).join("\n")}

## Optional

- [About Heal and how we write](${url("/about/")})
- [Privacy policy](${url("/privacy/")})
- [Terms](${url("/terms/")})
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
