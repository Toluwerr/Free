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

Items require unique nonempty IDs and labels. Disabled items are visible but cannot be selected. The initial selection defaults to the first enabled item, or an empty string when no enabled item exists. The accessible group label defaults to Tabs.

The tab list scrolls horizontally when constrained. The selected tab uses the accent foreground and semibold text, without an underline or tab-row divider. The content is transparent and has no automatic padding or surface. Each panel remains mounted while hidden, preserving managed content and native input state. Switching is immediate, without a content-remount or transition.

Arrow keys wrap between enabled tabs and activate them immediately. Home and End activate the first or last enabled tab. Horizontal navigation respects right-to-left direction. Only the selected tab is in the tab sequence, and the visible panel is focusable. Focus moves to the selected tab when a programmatic update hides the previously focused panel. Clicking the current tab does not trigger another callback or remount.

User changes invoke onChange after selection updates. Programmatic changes do not invoke it. getContent returns the managed panel for a known ID. Disposal releases all panels, owned content, listeners and scoped styles. Route synchronization remains the application's responsibility.

## Dynamic tabs

```js
const tabs = UI.createTabs([
  { id: "one", label: "First", closable: true },
  { id: "two", label: "Second", closable: true }
], { reorderable: true, onClose: id => console.log("Closed", id) });

tabs.addTab({ id: "three", label: "Third", closable: true });
tabs.getContent("three").append(UI.createText({ text: "New panel" }));
tabs.moveTab("three", 0);
tabs.removeTab("two");
```

Use getItems to read an immutable item snapshot; setItems replaces the collection, retaining existing tab and panel nodes by ID. addTab inserts at an optional zero-based index, removeTab disposes the removed tab and its owned panel, and moveTab moves a tab to a zero-based index without remounting its panel. These methods are chainable and do not invoke user callbacks. setProps also accepts items with an explicit valid selected value when replacing a selected item.

When the current item is removed or disabled through setItems, the next enabled item is selected, falling back to a previous enabled item. If none remain, selected is an empty string and the tablist becomes focusable. Adding an enabled item restores selection.

Set closable on individual items to show a separate close control. Delete on a focused closable tab also closes it. User closure calls onClose, then onChange if selection changed. Set reorderable to enable desktop drag and drop or Shift plus the horizontal arrow keys on a focused tab. User reordering invokes onReorder with the new item ID order. Touch reordering is not implemented; applications can use moveTab through their own controls. Existing tabs do not show close controls or enable reordering by default. Focus and retained input state are preserved when possible.
