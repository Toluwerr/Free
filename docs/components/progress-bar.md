# Progress Bar

`createProgressBar(options, ownerDocument?)` displays task progress using a native progress element.

```ts
const progress = createProgressBar({
  label: "Uploading files",
  value: 25,
  max: 100
});

root.append(progress);
progress.setProps({ value: 75 });
progress.setProps({ value: null });
```

A nonempty accessible label is required. Max defaults to 100 and must be finite and positive. Value defaults to null, representing indeterminate progress. Finite numeric values must be between zero and max inclusive. Update max and value together if reducing the maximum below the current value. The native progress element provides progress semantics without redundant ARIA value attributes.

The track is a thin rounded surface with an accent fill. Small, medium and large sizes are 4, 6 and 8 pixels high, respectively. Width fills the available space and can be constrained using layout sizing. Indeterminate progress displays a traveling accent segment, with a static segment when reduced motion is preferred. Forced colors use native rendering.

The component does not track tasks, run timers for determinate progress, display automatic percentages or invoke completion callbacks. The consumer supplies updates and handles completion. Disposal releases the element and scoped stylesheet.
