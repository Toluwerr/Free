# Textarea

`createTextarea(options, ownerDocument?)` creates a native multiline text field.

```ts
const description = createTextarea({
  label: "Description",
  placeholder: "Describe your project",
  rows: 4,
  onInput: value => updateDescription(value)
});

root.append(description);
description.setProps({ value: "First line\nSecond line" });
```

Textarea shares Input's fixed sizes, native field styling, accessible label, placeholder, name, required, disabled, readOnly, invalid, value and callbacks. Values are strings with LF line endings. Programmatic CR or CRLF strings must be normalized before assignment.

Rows defaults to 4 and must be a positive integer within the native signed 32-bit limit. Resize accepts none, vertical (default), horizontal or both. Resizing is handled by the browser. Use layout sizing for an explicit width or height. There is no automatic height expansion or custom resize handle.

Enter inserts a newline. User edits synchronize the property snapshot before onInput; native commit events invoke onChange. Programmatic updates do not invoke callbacks, and unrelated updates preserve the caret and selection. Native form resets and direct value assignments require application-side synchronization, as with Input.

The native textarea element and stylesheet remain shared with the existing managed lifecycle. Disposal releases listeners and the stylesheet reference.
