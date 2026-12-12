# Spinner

`createSpinner(options?, ownerDocument?)` displays an indeterminate loading indicator.

```ts
const spinner = createSpinner({ label: "Loading results" });
root.append(spinner);

const inline = createSpinner({
  label: "",
  size: "small",
  tone: "inherit"
});
button.append(inline);
```

The indicator uses a thin rotating partial ring, without a track or surrounding surface. Sizes are small (14 pixels), medium (20 pixels) and large (28 pixels). Medium is the default. The available tones are accent (default), default text and inherited foreground, allowing use inside existing controls without arbitrary color overrides.

A nonempty label exposes an indeterminate progressbar with an accessible name. The default label is Loading. Supply an empty label for decorative use alongside an existing accessible loading message. No numeric value is exposed. The ring remains static when reduced motion is preferred and uses system foreground color in forced-colors mode.

All properties can be updated through setProps without remounting the indicator. Spinner does not perform asynchronous work, disable a parent control or determine when loading finishes. Consumers remove, hide or dispose the indicator when work completes. No JavaScript animation timers or global event listeners are used.
