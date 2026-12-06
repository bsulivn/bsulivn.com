import { visit } from "unist-util-visit";
import fs from "node:fs";
import path from "node:path";

export default function remarkWikiLinks(options = {}) {
  function loadPostsIndex(postsDir) {
    const dir =
      postsDir || path.resolve(process.cwd(), "src/content/posts");
    const index = new Map();
    if (!fs.existsSync(dir)) return index;
    for (const file of fs.readdirSync(dir)) {
      if (!/\.(md|mdx)$/.test(file)) continue;
      const slug = file.replace(/\.(md|mdx)$/, "").toLowerCase();
      const content = fs.readFileSync(path.join(dir, file), "utf8");
      const fm = content.match(/^title:\s*["']?(.+?)["']?\s*$/m);
      index.set(slug, fm ? fm[1].replace(/^["']|["']$/g, "") : slug);
    }
    return index;
  }

  const postsIndex = loadPostsIndex(options.postsDir);

  return (tree) => {
    visit(tree, "text", (node, index, parent) => {
      if (!parent || typeof index !== "number") return;
      if (["link", "linkReference", "code", "inlineCode"].includes(parent.type))
        return;

      const matches = [...node.value.matchAll(/\[\[([^\]]+)\]\]/g)];
      if (matches.length === 0) return;

      const newNodes = [];
      let last = 0;

      for (const match of matches) {
        const start = match.index;
        const full = match[0];
        if (start > last) {
          newNodes.push({ type: "text", value: node.value.slice(last, start) });
        }

        const inner = match[1];
        const [rawSlug, customLabel] = inner.split("|");
        const slug = rawSlug
          .trim()
          .toLowerCase()
          .replace(/\s+/g, "-");

        if (postsIndex.has(slug)) {
          newNodes.push({
            type: "link",
            url: "/posts/" + slug,
            data: { hProperties: { className: ["wiki-link"] } },
            children: [
              {
                type: "text",
                value: customLabel?.trim() || postsIndex.get(slug) || slug,
              },
            ],
          });
        } else {
          newNodes.push({
            type: "wikiLinkUnresolved",
            data: {
              hName: "span",
              hProperties: {
                className: ["wiki-link", "wiki-link--unresolved"],
                title: "Unplanted post: " + slug,
              },
            },
            children: [
              { type: "text", value: customLabel?.trim() || slug },
            ],
          });
        }

        last = start + full.length;
      }

      if (last < node.value.length) {
        newNodes.push({ type: "text", value: node.value.slice(last) });
      }

      parent.children.splice(index, 1, ...newNodes);
      return index + newNodes.length;
    });
  };
}
