import type { Article } from "./site";

// The three topic hubs. Each lists every article in its cluster, pillar first, so every post is
// one click from the home page and the blog index (crawl depth for "Discovered, not indexed" posts).
export const TOPICS = [
  { cluster: "no-contact", name: "No contact", hub: "/blog/articles/no-contact-rule-guide/" },
  { cluster: "texting-your-ex", name: "Texting your ex", hub: "/blog/articles/should-i-text-my-ex/" },
  { cluster: "getting-over", name: "Getting over a breakup", hub: "/blog/articles/7-stages-of-breakup/" },
] as const;

export type Topic = (typeof TOPICS)[number];

export function articlesByTopic(articles: Article[]) {
  return TOPICS.map((topic) => ({
    ...topic,
    posts: articles
      .filter((post) => post.data.cluster === topic.cluster)
      .sort(
        (a, b) =>
          Number(b.data.pillar) - Number(a.data.pillar) ||
          (a.data.seriesDay && b.data.seriesDay ? a.data.seriesDay - b.data.seriesDay : a.data.title.localeCompare(b.data.title)),
      ),
  }));
}
