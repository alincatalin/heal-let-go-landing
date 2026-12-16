// Umami custom events (loaded in Base.astro); they show up under Events in the Umami dashboard.
export type AnalyticsEvent = "Store Click" | "Tool Completed" | "Tool CTA Click" | "Email Signup";

type Umami = { track: (event: string, data?: Record<string, string>) => void };

export function track(event: AnalyticsEvent, data?: Record<string, string>) {
  (window as unknown as { umami?: Umami }).umami?.track(event, data);
}

// One "Store Click" per tap on any App Store or Google Play link, with which store and which
// placement (data-cta on the link or its container: "app-box", "final", "hero"...; "button" otherwise),
// plus the visit's source (data-source set by tagStoreLinks: "tiktok", or else the page's "blog",
// "tool", "landing") and campaign (the post slug on blog posts).
export function trackStoreClicks(doc: Document) {
  doc.addEventListener("click", (event) => {
    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
    if (!link) return;
    const result = link.closest<HTMLElement>("[data-result]")?.dataset.result;
    const toolPlacement = link.dataset.toolCta;
    if (toolPlacement) {
      track("Tool CTA Click", {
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
    const { storeSource, storeCampaign } = doc.body.dataset;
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
      ...(storeCampaign ? { page: storeCampaign } : {}),
    });
  });
}
