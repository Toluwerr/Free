# Navigation Bar

A navigation landmark for reusable page or view destinations. Use one factory for horizontal bars, vertical navigation, compact icon rails and bottom navigation. All modes share selection, grouping and update behavior.

```js
const navigation = UI.createNavigationBar([
  { id: "main", items: [
    { id: "home", label: "Home", icon: "house" },
    { id: "files", label: "Files", icon: "folder" }
  ] },
  { id: "preferences", label: "Preferences", items: [
    { id: "settings", label: "Settings", icon: "settings" }
  ] }
], {
  label: "Main navigation",
  selected: "home",
  mode: "vertical",
  onChange: id => showView(id)
});

root.append(navigation);
navigation.setProps({ mode: "rail" });
```

Modes: bar (default), vertical, rail and bottom. Rail and bottom items require icons. Rail keeps accessible names and native title hints when text is hidden. The component does not position itself in the viewport: compose it with your application layout.

Group IDs must be unique, and item IDs must be unique across all groups. Groups may omit their headings. Use an item with href for a native link; HTTP, HTTPS and relative links are supported. Link navigation is not intercepted, and the application supplies the current route via selected. Button destinations update the selection before calling onChange. Disabled items cannot be selected or activated. Set selected to null for no current destination. Programmatic updates do not emit callbacks.

Use setProps to replace groups or change selection and mode. Existing destination nodes are retained by ID unless switching between a link and a button. Use native Tab, Enter and Space behavior; navigation is not an ARIA menu or tablist. Actual tabs with content panels use Tabs instead. Existing theme tokens determine all visual states. No external CSS or router is required.
