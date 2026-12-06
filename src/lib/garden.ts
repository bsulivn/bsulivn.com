import { getCollection, type CollectionEntry } from "astro:content";

export type NoteEntry = CollectionEntry<"notes">;
export type NoteStage = NoteEntry["data"]["stage"];
export type NoteKind = NoteEntry["data"]["kind"];

export const STAGE_GLYPHS: Record<NoteStage, string> = {
  seedling: "◔",
  budding: "◑",
  evergreen: "●",
};

export const STAGE_ORDER: readonly NoteStage[] = [
  "seedling",
  "budding",
  "evergreen",
] as const;

export function stageGlyph(stage: NoteStage): string {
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

export async function getPublishedNotes(): Promise<NoteEntry[]> {
  const notes = await getCollection("notes", ({ data }) => !data.draft);
  return notes.sort(
    (a, b) =>
      b.data.tended.getTime() - a.data.tended.getTime() ||
      b.data.planted.getTime() - a.data.planted.getTime(),
  );
}

export async function getNotesByKind(kind: NoteKind): Promise<NoteEntry[]> {
  const notes = await getPublishedNotes();
  return notes.filter((note) => note.data.kind === kind);
}

export function groupNotesByMonth(
  notes: NoteEntry[],
): Array<{ key: string; label: string; notes: NoteEntry[] }> {
  const groups: Array<{ key: string; label: string; notes: NoteEntry[] }> = [];
  const byKey = new Map<
    string,
    { key: string; label: string; notes: NoteEntry[] }
  >();

  for (const note of notes) {
    const date = note.data.tended;
    const key = `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}`;
    let group = byKey.get(key);
    if (!group) {
      group = { key, label: formatMonthYear(date), notes: [] };
      byKey.set(key, group);
      groups.push(group);
    }
    group.notes.push(note);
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
  notes?: NoteEntry[],
): Promise<Map<string, NoteEntry[]>> {
  const allNotes = notes ?? (await getPublishedNotes());
  const map = new Map<string, NoteEntry[]>();

  for (const source of allNotes) {
    const slugs = extractWikiLinkSlugs(source.body);
    for (const slug of slugs) {
      if (slug === source.id) continue;
      const targets = map.get(slug) ?? [];
      if (!targets.some((note) => note.id === source.id)) {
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
  notes: NoteEntry[],
): Array<{ tag: string; count: number }> {
  const counts = new Map<string, number>();

  for (const note of notes) {
    for (const tag of note.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}
