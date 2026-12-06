import { visit } from "unist-util-visit";

const FILE_RE = /(?:title|file)=["']([^"']+)["']/;

export default function remarkCodeTitle() {
  return (tree) => {
    visit(tree, "code", (node) => {
      if (typeof node.meta === "string") {
        const match = node.meta.match(FILE_RE);
        if (match) {
          node.data = {
            ...(node.data ?? {}),
            hProperties: {
              ...(node.data?.hProperties ?? {}),
              "data-file": match[1],
            },
          };
        }
      }
    });
  };
}

export function shikiCodeTitleTransformer() {
  return {
    name: "code-title",
    pre(node) {
      const raw = this.options.meta?.__raw ?? "";
      const match = raw.match(FILE_RE);
      if (match) {
        node.properties["data-file"] = match[1];
      }
    },
  };
}
