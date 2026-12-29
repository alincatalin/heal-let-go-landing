// Umami custom events (loaded in Base.astro); they show up under Events in the Umami dashboard.
export type AnalyticsEvent = "Store Click" | "Tool Completed" | "Tool CTA Click" | "Email Signup";

type Umami = { track: (event: string, data?: Record<string, string>) => void };

export function track(event: AnalyticsEvent, data?: Record<string, string>) {
  (window as unknown as { umami?: Umami }).umami?.track(event, data);
}

// Which page a tap came from, on every page: the page's own campaign name where it sets one
// (post slug, "no-contact-app"...), otherwise the last part of the path ("home" for /,
// "tool-<slug>" for /tools/<slug>/). Before 2026-12-30 `page` was only sent where a campaign was set,
// so 58% of taps had none.
export function pageName(pathname: string, storeCampaign?: string): string {
  if (storeCampaign) return storeCampaign;
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) return "home";
  if (parts[0] === "tools" && parts[1]) return `tool-${parts[1]}`;
  return parts[parts.length - 1];
}

// The tool a Tool CTA Click came from: /tools/<slug>/ pages, else the page name (homepage demo, articles).
export function toolName(pathname: string, storeCampaign?: string): string {
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] === "tools" && parts[1]) return parts[1];
  return pageName(pathname, storeCampaign);
}

// The visit's UTM campaign, kept for the visit by tagStoreLinks (sessionStorage "heal-utm").
function visitCampaign(): string | undefined {
  try {
    const saved = sessionStorage.getItem("heal-utm");
    return saved ? ((JSON.parse(saved) as { campaign?: string }).campaign ?? undefined) : undefined;
  } catch {
    return undefined;
  }
}

// One "Store Click" per tap on any App Store or Google Play link, with which store and which
// placement (data-cta on the link or its container: "app-box", "final", "hero"...; "button" otherwise),
// the visit's source (data-source set by tagStoreLinks: "tiktok", or else the page's "blog",
// "tool", "landing"), the page it came from (always set), the campaign (the visit's utm_campaign,
// else the page's own campaign) and, on pages running a store test, the arm ("a" or "b").
export function trackStoreClicks(doc: Document) {
  doc.addEventListener("click", (event) => {
    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
    if (!link) return;
    const result = link.closest<HTMLElement>("[data-result]")?.dataset.result;
    const toolPlacement = link.dataset.toolCta;
    if (toolPlacement) {
      track("Tool CTA Click", {
        tool: toolName(doc.location.pathname, doc.body.dataset.storeCampaign),
        page: pageName(doc.location.pathname, doc.body.dataset.storeCampaign),
        placement: toolPlacement,
        destination: new URL(link.href).pathname,
        ...(result ? { result } : {}),
      });
      return;
    }
    const store = link.href.startsWith("https://apps.apple.com/")
      ? "ios"
      : link.href.startsWith("https://play.google.com/store/")
        ? "android"
        : undefined;
    if (!store) return;
    const placement = link.closest<HTMLElement>("[data-cta]")?.dataset.cta ?? "button";
    const { storeSource, storeCampaign, storeTestArm } = doc.body.dataset;
    const campaign = visitCampaign() ?? storeCampaign;
    const source = link.dataset.source ?? storeSource;
    const from = new URLSearchParams(doc.location.search).get("from");
    const entry = storeCampaign === "unsent-text" && from === "quiz" ? "quiz"
      : storeCampaign === "should-i-text-my-ex" && from === "article" ? "article"
      : undefined;
    track("Store Click", {
      store,
      ...(result ? { result } : {}),
      ...(entry ? { entry } : {}),
      placement,
      ...(source ? { source } : {}),
      page: pageName(doc.location.pathname, storeCampaign),
      ...(campaign ? { campaign } : {}),
      ...(storeTestArm ? { arm: storeTestArm } : {}),
    });
  });
}
