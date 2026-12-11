# List

`createList(options?, ownerDocument?)` creates a native ordered or unordered list with fixed spacing and independently managed items.

```ts
const list = createList({ density: "compact" });
list.addItem("Documents");
const item = list.addItem();
item.append(createIcon({ name: "folder" }));
item.append(createText({ text: "Projects" }));
root.append(list);
item.dispose();
```

The ordered construction option selects ol instead of ul and defaults to false. Markers are hidden by default; enable markers for native bullets or numbering. Density is regular by default, with compact also available. Markers and density can change through setProps without replacing items. The explicit list role preserves list semantics when visual markers are absent.

addItem accepts an optional plain string or managed element and returns a managed li. Append further components directly to that item. Add items as needed, dispose an item to remove it permanently, or use detach and append to move existing list items. Only append managed li elements directly to the list itself.

List does not implement selection, virtualization, sorting or application navigation. Use native controls and compose layout components within items as needed. Disposing the list disposes every item it still owns and their descendants.
