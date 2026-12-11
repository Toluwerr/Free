# Toggle

`createToggle(options, ownerDocument?)` creates a binary on/off switch using a native button.

```ts
const toggle = createToggle({
  label: "Notifications",
  checked: true,
  onChange: checked => updateNotifications(checked)
});

root.append(toggle);
toggle.setProps({ checked: false });
```

A nonempty label is required and provides the accessible name. The label is not visually rendered; compose visible text separately. Checked and disabled default to false. The button exposes switch semantics and aria-checked, with native keyboard activation through Space and Enter. Its visible thumb position distinguishes on from off independently of color. The thumb animates between positions using native CSS transitions, respecting reduced motion and right-to-left direction.

User activation updates checked before invoking onChange with the new boolean and native click event. Programmatic property changes do not invoke the callback. Disabled switches cannot be activated. The switch retains its native button and focus across state updates.

The fixed track is 40 by 24 pixels. Provide adequate spacing around switches in touch layouts. This switch represents an immediate setting, not a submitted checkbox form value. It does not participate in form submission or native form reset. Disposal releases its owned thumb, event listener and stylesheet reference.
