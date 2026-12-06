import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getPublishedNotes } from "../lib/garden";

export async function GET(context: APIContext) {
  const notes = await getPublishedNotes();

  return rss({
    title: "bsulivn.com",
    description: "Working notes on software, agents, and craft by Bob Sullivan.",
    site: context.site ?? "https://bsulivn.com",
    items: notes.map((note) => ({
      title: note.data.title,
      pubDate: note.data.tended,
      description: note.data.description,
      link: `/notes/${note.id}/`,
      categories: note.data.tags,
    })),
  });
}
