# Tabs

`createTabs(items, options?, ownerDocument?)` creates a horizontal tab list and managed content panels.

```ts
const tabs = createTabs([
  { id: "overview", label: "Overview" },
  { id: "settings", label: "Settings" }
], {
  label: "Workspace",
  selected: "overview",
  onChange: id => updateLocation(id)
});

tabs.getContent("overview").append(createText({ text: "Overview content" }));
tabs.getContent("settings").append(createText({ text: "Settings content" }));
root.append(tabs);
tabs.setProps({ selected: "settings" });
```

Items require unique nonempty IDs and labels. Disabled items are visible but cannot be selected. At least one enabled item is required. The initial selection defaults to the first enabled item. The accessible group label defaults to Tabs. Items remain fixed at creation.

The tab list scrolls horizontally when constrained. The selected tab uses the accent foreground and semibold text, without an underline or tab-row divider. The content is transparent and has no automatic padding or surface. Each panel remains mounted while hidden, preserving managed content and native input state. Switching is immediate, without a content-remount or transition.

Arrow keys wrap between enabled tabs and activate them immediately. Home and End activate the first or last enabled tab. Horizontal navigation respects right-to-left direction. Only the selected tab is in the tab sequence, and the visible panel is focusable. Focus moves to the selected tab when a programmatic update hides the previously focused panel. Clicking the current tab does not trigger another callback or remount.

User changes invoke onChange after selection updates. Programmatic changes do not invoke it. getContent returns the managed panel for a known ID. Disposal releases all panels, owned content, listeners and scoped styles. Dynamic tab creation, closable tabs and route synchronization are not included.
