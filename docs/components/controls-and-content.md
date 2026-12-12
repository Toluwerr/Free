# Additional controls and content

All factories accept an optional owner document as their final argument. Append the returned managed handles to a root or compatible container. The normal property and disposal contracts apply.

| Factory | Properties and behavior |
| --- | --- |
| createSearchField | Input properties, onSearch(value). Search button or Enter invokes the callback. Clear emits the input callback and restores field focus. It does not perform a network search. |
| createPasswordField | Input properties, revealed, autocomplete (current-password, new-password, off), onRevealChange. Defaults to concealed text. It does not store or transmit the supplied value. |
| createDownloadButton | filename, data (Blob or function returning a Blob or promise), task-control presentation options. Initiates a native download from supplied bytes. Success means the request was initiated, not that a file was saved. The host may block downloads; the object URL is revoked after a short grace period. |
| createScrollToControl | target (same-document Element), label, block and inline alignment, behavior (auto or smooth), button presentation and disabled. Respects reduced-motion preference. |
| createEmptyState | title, description, icon (or null), tone (neutral or error), actionLabel, onAction. The optional action is consumer-owned. |
| createAvatar | name, optional src, initials and size (small, medium or large). Falls back to initials while the image is absent, loading or broken. The accessible name is the person's name. |
| createAvatarGroup | items (name, optional src and initials), label, maxVisible, size. Displays a bounded number of avatars plus a count with accessible names for overflow. |
| createColorSwatch | color (hex RGB or RGBA in 3, 4, 6 or 8 digit form), label, selected, disabled, onSelect(color). Selection is consumer-controlled; update selected when appropriate. Alpha is shown over a checkerboard. It does not change the library theme. |
| createChecklist | createChecklist(items, options). Items have fixed unique id, label and optional disabled. Options: label, checked IDs, disabled, onChange(checked, id). Native checkbox semantics and keyboard interaction. |
| createStopwatch | label, disabled, onRunningChange. Start, pause/resume and reset controls. The handle exposes running, elapsed (milliseconds), start(), pause(), reset(). Uses a monotonic clock; disposal stops the timer. Programmatic methods do not emit the user callback. Disabling controls does not pause a running timer. |

```js
const search = UI.createSearchField({
  label: "Search projects",
  onSearch: value => console.log(value)
});
const avatars = UI.createAvatarGroup({
  items: [{ name: "Alex Kim" }, { name: "Sam Rivera" }],
  maxVisible: 1
});
const timer = UI.createStopwatch();
root.append(search).append(avatars).append(timer);
```
