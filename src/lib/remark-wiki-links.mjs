import { visit } from "unist-util-visit";
import fs from "node:fs";
import path from "node:path";

export default function remarkWikiLinks(options = {}) {
  function loadNotesIndex(notesDir) {
    const dir =
      notesDir || path.resolve(process.cwd(), "src/content/notes");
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

  const notesIndex = loadNotesIndex(options.notesDir);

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

        if (notesIndex.has(slug)) {
          newNodes.push({
            type: "link",
            url: "/notes/" + slug,
            data: { hProperties: { className: ["wiki-link"] } },
            children: [
              {
                type: "text",
                value: customLabel?.trim() || notesIndex.get(slug) || slug,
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
                title: "Unplanted note: " + slug,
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
