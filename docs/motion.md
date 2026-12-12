# Motion

`createTransition(handle, [closed, open], options?)` creates a two-state transition using the Web Animations API. It starts paused at the first keyframe. The default duration is 180ms with a smooth decelerating curve.

```ts
const transition = createTransition(panel, [
  { opacity: 0, transform: "translateY(-4px)" },
  { opacity: 1, transform: "translateY(0)" }
]);

await transition.play(true);
await transition.play(false);
```

Call `play(true)` to move toward the second state and `play(false)` to move toward the first. Reversing preserves the current timeline position instead of starting over. A playback promise resolves true when its requested endpoint is reached, or false when superseded or disposed. Repeated requests in the same direction share the active playback while it is in progress. If the requested endpoint has already been reached, outstanding playback in that direction resolves successfully even when the completion callback has not yet run.

The animation holds its endpoint until disposed. Disposing the transition or its managed element cancels it and releases its resources. Disposing the transition removes the animation effect and restores underlying styles.

The current operating system reduced-motion preference is honored at the start of each playback. There is no separate preference setting in the library. A zero duration also applies the endpoint immediately.

Use one transition per set of animated properties on an element. Prefer opacity and transforms for efficient animations; layout-affecting keyframes require browser layout. Components will own visibility, accessibility and state changes separately. Automatic intrinsic height measurement and arbitrary multi-keyframe sequences are not part of this primitive.
