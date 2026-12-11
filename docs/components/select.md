# Select

`createSelect(items, options, ownerDocument?)` creates a native single-selection dropdown.

```ts
const select = createSelect([
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" }
], {
  label: "Frequency",
  placeholder: "Choose a frequency",
  value: "weekly",
  onChange: value => updateFrequency(value)
});

root.append(select);
select.setProps({ value: "monthly" });
```

Options have unique nonempty string values, nonempty labels and optional disabled states. The option inventory is fixed at construction; an empty inventory is permitted. The required accessible label is separate from visible labels. Value defaults to null, showing a disabled placeholder. Programmatic updates can restore null; users cannot select the placeholder after choosing an option. A selected disabled option can be assigned programmatically.

Select shares Input and Textarea field styling, small, medium (default) and large sizes, focus, disabled and invalid states. The arrow and opened option picker retain native browser appearance, including mobile platform pickers. No custom popup or searchable list is included.

Name defaults to an empty string. Required defaults to false and uses native validation. Invalid defaults to false and supplies explicit accessible error styling. A selected enabled option participates in form submission. Native form reset and direct DOM changes require application-side snapshot synchronization.

User changes update the value before invoking onChange with the new value and native event. Programmatic updates do not invoke the callback. Disposal releases all owned options, event listeners and the shared stylesheet reference.
