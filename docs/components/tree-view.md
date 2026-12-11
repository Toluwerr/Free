# Tree View

`createTreeView(nodes, options?, ownerDocument?)` displays nested hierarchical data with expandable branches and single selection.

```ts
const tree = createTreeView([
  {
    id: "src",
    label: "src",
    icon: "folder",
    children: [
      { id: "index", label: "index.ts", icon: "file-code" }
    ]
  },
  { id: "readme", label: "README.md", icon: "file-text" }
], { expanded: ["src"], onSelect: id => openItem(id) });

root.append(tree);
```

Each node requires a globally unique nonempty id and a nonempty label. Icons are optional Lucide names. Nonempty children establish a branch. The hierarchy is defined at construction; this version does not mutate the node inventory dynamically.

The label names the tree and defaults to Tree. Expanded is a readonly array of branch IDs and defaults to empty. Selected is a single node ID or null. Selection and expansion are independent; a selected descendant can remain selected when its ancestor is closed. Use new arrays in setProps. User changes invoke onSelect and onExpand respectively; programmatic changes do not invoke callbacks.

Click or Enter selects the node and toggles it if it is a branch. Space selects without toggling. Up and Down move through visible nodes, Home and End move to the first and last visible nodes, and Right and Left expand or collapse branches or move to a child or parent. Horizontal direction follows the document direction. Focus uses a single roving tab stop, and closing an ancestor of the focused item returns focus to a visible ancestor. Native focus indication is retained.

The tree uses tree, treeitem and group roles, accessible names, selection and expanded states. Closed branches remain mounted but hidden. The fixed selected state and optional Lucide icons define the visual presentation. Disposal releases the entire managed hierarchy.

No filesystem access, drag and drop, multi-selection, lazy branch fetching or virtualization is built in.
