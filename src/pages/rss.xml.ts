import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getPublishedPosts } from "../lib/garden";

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts();

  return rss({
    title: "bsulivn.com",
    description: "My digital garden.",
    site: context.site ?? "https://bsulivn.com",
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.tended,
      description: post.data.description,
      link: `/posts/${post.id}/`,
      categories: post.data.tags,
    })),
  });
}
