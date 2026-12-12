# Breadcrumb

`createBreadcrumb(items, options?, ownerDocument?)` creates a navigation path.

```ts
const breadcrumb = createBreadcrumb([
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Website" }
]);

root.append(breadcrumb);
breadcrumb.setProps({
  items: [
    { label: "Home", href: "/" },
    { label: "Settings" }
  ]
});
```

Items contain nonempty labels and optional nonempty href values. The final item always represents the current page, rendered as noninteractive text with aria-current. Earlier items with href use native links; earlier items without href are noninteractive. The navigation label defaults to Breadcrumb. An empty path is permitted.

The component uses a semantic navigation landmark, ordered list and decorative Lucide chevrons. Items wrap in constrained layouts, and the separator direction follows right-to-left text. Native links retain keyboard focus, standard navigation and browser link actions. The current item is distinguished by foreground and weight.

Supply a new immutable items array to update the path. Path replacement disposes the old item handles and builds a new list; the navigation landmark itself remains mounted. Existing link focus is not preserved when the path is replaced. Label-only updates preserve existing items. No routing framework, automatic path discovery or overflow menu is included. Disposal releases the list and scoped stylesheet.
