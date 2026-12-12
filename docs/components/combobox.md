# Combobox

`createCombobox(root, items, options)` creates an editable search field with a single-selection list of predefined options. Supply the existing root so the results use its managed overlay and styling scope. Append the returned input inside that root.

```ts
const combobox = createCombobox(root, [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "orange", label: "Orange" }
], {
  label: "Fruit",
  placeholder: "Search fruits",
  onChange: value => updateFruit(value)
});

root.append(combobox);
combobox.setProps({ value: "orange" });
```

Option values must be unique nonempty strings with nonempty labels. Disabled options are visible but not selectable by users. The option inventory is fixed at construction. The selected value defaults to null. Search is a local case-insensitive label substring match. Query text is temporary and distinct from the committed value; typing does not commit arbitrary strings.

Click opens the full list. Editing filters it. Arrow keys navigate enabled matches, Enter commits the active option, and Escape, Tab, blur or outside interaction dismisses the list and restores the committed label. Click a result to select it. Selection updates the component before onChange runs. Programmatic changes do not invoke callbacks. Set value to null to clear selection. The native input retains focus while the list exposes active-descendant and selection semantics.

The input uses the existing field styles and small, medium and large sizes. The raised results list uses the shared overlay placement system and is scrollable, with an empty-results message. No native form name or required constraint is provided because the displayed text differs from the committed value. Integrate the selected value separately into application forms. No free-text submission, asynchronous search, multiple selection or dynamic option inventory is included. Disposal releases the results overlay and managed listeners.
