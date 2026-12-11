# Sidebar

`createSidebar(options?, ownerDocument?)` creates a vertical navigation region with optional header and footer content. It is a docked layout component, not an application shell or floating drawer.

```ts
const sidebar = createSidebar({ label: "Workspace navigation" });
sidebar.header.append(createElement("strong", { text: "Workspace" }));
sidebar.navigation.append(createElement("a", {
  text: "Projects",
  attributes: { href: "/projects", "aria-current": "page" }
}));
sidebar.footer.append(createElement("button", { text: "Settings" }));
setLayoutSize(sidebar, { width: 220, height: 400 });
root.append(sidebar);
```

The label names the native navigation landmark and defaults to Navigation. The variant defaults to standard and supports the fixed Surface variants. Header and footer are hidden when empty and become visible on the next mutation observer delivery after content is added. The navigation region occupies remaining space and scrolls independently when the sidebar has a constrained height.

Use layout sizing or a containing layout to determine width and height. Sidebar has no fixed width, imposed page placement, collapse behavior or route management. Navigation items retain native semantics and ordinary tab order. Consumers can mark the current link with aria-current. Header and footer actions remain outside the navigation landmark.

Property updates preserve the regions and child identity. Disposal releases managed content and the observer. Responsive application placement and collapsible or overlay behavior can be composed separately.
