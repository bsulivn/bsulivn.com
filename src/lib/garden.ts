import { getCollection, type CollectionEntry } from "astro:content";

export type PostEntry = CollectionEntry<"posts">;
export type PostStage = PostEntry["data"]["stage"];

export const STAGE_GLYPHS: Record<PostStage, string> = {
  seedling: "◔",
  budding: "◑",
  evergreen: "●",
};

export const STAGE_ORDER: readonly PostStage[] = [
  "seedling",
  "budding",
  "evergreen",
] as const;

export function stageGlyph(stage: PostStage): string {
  return STAGE_GLYPHS[stage] ?? STAGE_GLYPHS.seedling;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

export function formatIsoDate(date: Date): string {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

export function formatDayOfMonth(date: Date): string {
  return pad2(date.getUTCDate());
}

export function formatShortMonthDay(date: Date): string {
  return `${MONTHS[date.getUTCMonth()].slice(0, 3)} ${pad2(date.getUTCDate())}`;
}

export function formatMonthYear(date: Date): string {
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

export function estimateReadingMinutes(body?: string): number {
  if (!body) return 1;
  const withoutFences = body.replace(/```[\s\S]*?```/g, "");
  const cleaned = withoutFences.replace(/[#*_`~>\[\]()!|—–\-]/g, " ");
  const words = cleaned.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export async function getPublishedPosts(): Promise<PostEntry[]> {
  const posts = await getCollection("posts", ({ data }) => !data.draft);
  return posts.sort(
    (a, b) =>
      b.data.tended.getTime() - a.data.tended.getTime() ||
      b.data.planted.getTime() - a.data.planted.getTime(),
  );
}

export function groupPostsByMonth(
  posts: PostEntry[],
): Array<{ key: string; label: string; posts: PostEntry[] }> {
  const groups: Array<{ key: string; label: string; posts: PostEntry[] }> = [];
  const byKey = new Map<
    string,
    { key: string; label: string; posts: PostEntry[] }
  >();

  for (const post of posts) {
    const date = post.data.tended;
    const key = `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}`;
    let group = byKey.get(key);
    if (!group) {
      group = { key, label: formatMonthYear(date), posts: [] };
      byKey.set(key, group);
      groups.push(group);
    }
    group.posts.push(post);
  }

  return groups;
}

export function extractWikiLinkSlugs(body?: string): string[] {
  if (!body) return [];
  const withoutFences = body.replace(/```[\s\S]*?```/g, "");
  const withoutInlineCode = withoutFences.replace(/`[^`]*`/g, "");
  const linkPattern = /\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g;
  const slugs = new Set<string>();
  let match: RegExpExecArray | null;

  while ((match = linkPattern.exec(withoutInlineCode)) !== null) {
    const raw = match[1];
    if (!raw) continue;
    const slug = raw.trim().toLowerCase().replace(/\s+/g, "-");
    if (slug) slugs.add(slug);
  }

  return [...slugs];
}

export async function getBacklinksMap(
  posts?: PostEntry[],
): Promise<Map<string, PostEntry[]>> {
  const allPosts = posts ?? (await getPublishedPosts());
  const map = new Map<string, PostEntry[]>();

  for (const source of allPosts) {
    const slugs = extractWikiLinkSlugs(source.body);
    for (const slug of slugs) {
      if (slug === source.id) continue;
      const targets = map.get(slug) ?? [];
      if (!targets.some((post) => post.id === source.id)) {
        targets.push(source);
        map.set(slug, targets);
      }
    }
  }

  for (const [target, sources] of map) {
    sources.sort(
      (a, b) => b.data.tended.getTime() - a.data.tended.getTime(),
    );
    map.set(target, sources);
  }

  return map;
}

export function getAllTags(
  posts: PostEntry[],
): Array<{ tag: string; count: number }> {
  const counts = new Map<string, number>();

  for (const post of posts) {
    for (const tag of post.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}
