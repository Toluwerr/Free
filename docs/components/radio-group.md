# Radio Group

`createRadioGroup(items, options, ownerDocument?)` creates a named collection of native radio buttons with visible option labels and single selection.

```ts
const group = createRadioGroup([
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" }
], {
  label: "Text size",
  value: "medium",
  onChange: value => updateSize(value)
});

root.append(group);
group.setProps({ value: "large" });
```

Options require unique nonempty values and nonempty labels. Individual options can be disabled. The option inventory and native name are fixed at construction. The group label is required and provides the accessible name; compose a visible group heading separately. Selection defaults to null, disabled and required default to false, and orientation defaults to vertical. Horizontal groups wrap in constrained layouts.

The native radio inputs share a generated name by default. Provide a distinct explicit name for form submission under a specific field key. Do not reuse that name for another radio group in the same form or tree. Native arrow keys, Space, tab navigation, label clicks, required validation and disabled fieldset behavior are retained. Programmatic selection may include a disabled option; disabled options cannot be selected by the user.

User selection synchronizes the value before onChange. Programmatic updates do not invoke it. Form submission includes the selected enabled radio value; native form reset restores the initial selection. Synchronize the component snapshot after a reset or direct DOM edits.

The fixed circular mark, spacing and interaction states use design tokens. Forced-colors mode restores native radio appearance. No custom theme or dynamic option inventory is included. Dispose the group to release all managed labels, radio inputs, listeners and scoped styles.
