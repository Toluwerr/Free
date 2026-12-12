# Interaction

Use native HTML controls and their built-in keyboard, pointer and focus behavior wherever possible. Managed elements already expose typed events through `on`. The interaction module supplies shared behavior only where native events need coordination.

## Pointer dragging

`bindPointerDrag(handle, handlers)` tracks a single primary pointer using pointer capture. It works with mouse, pen and touch. The start handler may return false to decline the interaction. Move events are delivered only for the active pointer. Pointer release calls end; pointer cancellation, lost capture or disposal during a drag calls cancel. The returned cleanup function removes the binding.

Apply an appropriate native touch-action value to the interactive region when implementing touch dragging. The binding does not disable page scrolling or prevent default pointer behavior globally.

## Keyboard actions

`bindKeyActions(handle, actions)` binds specific key names to actions on a focused managed element. It ignores composing, modified and already-handled events and does not intercept events from nested controls. Matching events prevent their native default action. Key repeats are delivered; actions that must run once can inspect event.repeat.

Reserve this helper for custom keyboard interactions. Do not replace the built-in keyboard activation of native buttons or links. Components remain responsible for accessible names, roles and state.

## Focus

`getFocusedElement(scope?)` follows focus through open shadow roots. Closed shadow roots cannot be inspected. `captureFocus(scope?)` captures the current focus and returns a function that attempts restoration without scrolling, reporting whether focus was restored. Detached targets are ignored.

Focus trapping, dismissal, outside interaction and positioning belong to the overlay system. No global event listeners are installed by these utilities.

## Accessibility validation

The browser regression suite checks named native controls, disabled behavior, keyboard activation, local composite navigation, focus restoration and relevant ARIA states. Composed-interface coverage verifies sequential focus through enabled text fields, skipping disabled controls and retaining a visible focus outline when validation is invalid. This automated coverage does not establish full accessibility conformance or screen-reader interoperability. Applications remain responsible for meaningful labels, logical reading order and appropriate composition.
