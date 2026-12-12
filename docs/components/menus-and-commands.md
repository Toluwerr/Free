# Menus and commands

Dropdown Menu uses the same scoped menu implementation as Context Menu. It opens from a managed button rather than a context click. Click toggles the menu, ArrowDown opens at the first enabled item, ArrowUp opens at the last. Arrow keys, Home, End, Escape and native activation work within the menu. Menu items remain fixed at creation; label and onSelect can be updated.

```js
const button = UI.createButton({ label: "Actions" });
root.append(button);
const menu = UI.createDropdownMenu(root, button, [
  { id: "copy", label: "Copy", icon: "copy" },
  { id: "delete", label: "Delete", disabled: true }
], { label: "Actions", onSelect: id => runAction(id) });
```

Menu Bar composes button-triggered dropdowns with the existing Toolbar keyboard behavior. It is a toolbar of menu buttons rather than an ARIA desktop menubar. Left and right navigate its horizontal triggers. Menus close when another trigger opens. Menu groups are fixed at creation. getMenu(id) returns an individual menu; closeMenus closes all of them.

```js
const bar = UI.createMenuBar(root, [
  { id: "file", label: "File", items: [{ id: "new", label: "New" }] },
  { id: "edit", label: "Edit", items: [{ id: "undo", label: "Undo" }] }
], { onSelect: (group, item) => runAction(group, item) });
root.append(bar);
```

Command Palette combines the existing modal dialog and search input with a keyboard-selectable result list. Search matches all typed terms against labels and optional keywords. Disabled items cannot be executed. Arrow keys move through enabled matches, Enter executes the active result, and Escape closes the modal. Selection closes the palette before invoking onSelect. Use setProps to update items, title, query or callback. Opening resets the search. The application chooses its own activation shortcut; the component does not register global keyboard shortcuts.

```js
const palette = UI.createCommandPalette(root, [
  { id: "settings", label: "Open settings", icon: "settings", keywords: ["preferences"] }
], { onSelect: id => runAction(id) });
palette.open();
```

All three components reuse existing fixed tokens, native focus and managed cleanup. Dropdowns and command palettes mount through their root; append only the trigger or Menu Bar.
