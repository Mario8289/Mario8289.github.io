/**
 * Rehype plugin that frames each standalone Markdown image (a paragraph holding only an image)
 * in a late-80s desktop window: title bar from the alt text, three buttons, a menu bar and a hard
 * drop shadow. Site-only decoration; the note in Obsidian stays a plain image link.
 */
const el = (tagName, className, children = [], extra = {}) => ({
  type: "element",
  tagName,
  properties: { className: className.split(" "), ...extra },
  children,
});
const text = value => ({ type: "text", value });

const button = () =>
  el("span", "border-foreground bg-background size-3 shrink-0 border");

const menuItem = label =>
  el("span", "", [
    el("span", "underline", [text(label[0])]),
    text(label.slice(1)),
  ]);

const frame = img => {
  const src = String(img.properties.src ?? "");
  const title = String(img.properties.alt || src.split("/").pop() || "image");

  return el(
    "figure",
    "not-prose border-foreground bg-background my-8 mr-[4px] border shadow-[4px_4px_0_0_var(--foreground)]",
    [
      el(
        "div",
        "bg-accent text-accent-foreground border-foreground flex items-center gap-1.5 border-b px-2 py-1 text-xs font-bold",
        [
          el("span", "flex-1 truncate", [text(title)]),
          button(),
          button(),
          button(),
        ],
        { ariaHidden: "true" }
      ),
      el(
        "div",
        "border-foreground text-foreground flex gap-4 border-b px-2 py-0.5 text-xs",
        ["File", "Edit", "View", "Help"].map(menuItem),
        { ariaHidden: "true" }
      ),
      img,
    ]
  );
};

const isBlank = node => node.type === "text" && !node.value.trim();

export const rehypeRetroWindow = () => tree => {
  const walk = node => {
    if (!node.children) return;
    node.children = node.children.map(child => {
      if (child.type === "element" && child.tagName === "p") {
        const content = child.children.filter(c => !isBlank(c));
        if (
          content.length === 1 &&
          content[0].type === "element" &&
          content[0].tagName === "img"
        ) {
          content[0].properties.className = ["block", "w-full", "h-auto"];
          return frame(content[0]);
        }
      }
      walk(child);
      return child;
    });
  };
  walk(tree);
};
