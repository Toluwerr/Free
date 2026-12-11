# Button

`createButton(options, ownerDocument?)` creates a native button with fixed interaction styling.

```ts
const button = createButton({
  label: "Save",
  icon: "check",
  onClick: () => saveChanges()
});
root.append(button);
button.setProps({ disabled: true });
```

The nonempty label is required. Variant supports primary (default), secondary, ghost and danger. Size supports small, medium (default) and large. The optional leading icon accepts any bundled Lucide name or null. Disabled defaults to false. Type accepts button (default), submit or reset, preserving native form behavior. onClick receives the native mouse event, including keyboard-generated clicks. Programmatic property updates do not invoke it.

Native buttons support Enter, Space, tab navigation and disabled behavior. The decorative icon inherits text color. A shared scoped stylesheet applies hover on hover-capable devices, pressed, focus-visible and disabled states using fixed tokens. No event-based hover tracker or style override API is exposed by the component.

The element stays mounted during updates. Use setLayoutSize for layout dimensions. The default heights are minimums, allowing text to wrap. Icon-only buttons are a separate component. Disposal releases listeners, owned icon content and its reference to the scoped stylesheet.

The stylesheet is registered in the owning document while detached and follows managed composition into shadow roots. Use managed append and detach for scope transfers. Direct native DOM transfers into another shadow root are not tracked. Inline stylesheet policies in a host document may restrict styling.
