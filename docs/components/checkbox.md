# Checkbox

`createCheckbox(options, ownerDocument?)` creates a native checkbox for independent selections and form values.

```ts
const checkbox = createCheckbox({
  label: "Include archived files",
  name: "archived",
  checked: false,
  onChange: checked => updateFilter(checked)
});

root.append(checkbox);
checkbox.setProps({ indeterminate: true });
```

A nonempty label supplies the accessible name. Compose visible text separately or place the checkbox within a native label. Checked, indeterminate, disabled and required default to false. Indeterminate represents a mixed state independently of checked, and native user activation clears it. Programmatic state updates do not emit change callbacks. Native changes synchronize both state properties before invoking onChange with the new checked value and native event.

Name defaults to an empty string and the submitted value defaults to on. Native form submission includes the value only for a checked, enabled, named control; indeterminate does not change submission semantics. Required uses native validation. Native form resets restore the initial checked value; synchronize the component snapshot after reset or direct DOM edits.

The fixed 20-pixel square uses a checkmark or dash to distinguish state without relying on color. Focus, hover, pressed and disabled states follow the fixed theme. Forced-colors mode restores native appearance. Provide sufficient spacing in touch layouts. Custom marks use embedded SVG data URLs, which require compatible host content security policies. No automatic group or select-all logic is included. Disposal releases the listener and shared stylesheet reference.
