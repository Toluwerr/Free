# Foundational components

All factories accept an optional owner document as their final argument. Append their returned managed handles normally. Use setProps for partial updates; programmatic updates do not invoke user callbacks.

| Factory | Properties and behavior |
| --- | --- |
| createButtonGroup | label (required), orientation (horizontal or vertical), connected (default true). Append existing Button or IconButton handles; shared corners apply to direct button children. Native Tab order is retained. |
| createAsyncButton | label, action(signal), pendingLabel, successMessage, errorMessage, disabled, variant, size, icon. Prevents concurrent actions and shows result feedback. state is idle, pending, success or error. Disposal aborts the supplied signal; the action must cooperate with it. |
| createCopyButton | text, optional writeText(text, signal), plus the task presentation properties. Default clipboard API requires host permission and secure context. Feedback follows the real promise outcome. |
| createUndoRedoControl | label, canUndo, canRedo, disabled, onUndo, onRedo. The consumer owns history and updates availability. |
| createExpandControl | expanded, expandLabel, collapseLabel, controls (optional target ID), disabled, onChange(expanded). Exposes aria-expanded; the consumer owns the target region. |
| createNumberStepper | label, value, min, max, step, disabled, name, onChange(value). Native number field and increment/decrement buttons. Values must align to the step; invalid committed input restores the previous value. Commit on native change or button interaction. |
| createBadge | text, tone (neutral, accent, danger). Noninteractive status label. |
| createAlert | title, description, tone (info or error), dismissible, onDismiss. A persistent message with optional dismissal; dismissal disposes the component. |
| createDescriptionList | entries of term and description, orientation (horizontal or vertical). Native description-list semantics. Replace the entries array when updating content. |
| createTextCounter | text, mode (characters or words), max (number or null). Exposes count and exceeded. Characters are Unicode code points; words are whitespace-delimited tokens. It does not enforce input limits. Update text from the field's input callback. |

```js
const number = UI.createNumberStepper({
  label: "Quantity", min: 0, max: 20, value: 2,
  onChange: value => console.log(value)
});
const copy = UI.createCopyButton({ text: "Example" });
const counter = UI.createTextCounter({ max: 100 });
const field = UI.createInput({
  label: "Name",
  onInput: value => counter.setProps({ text: value })
});
root.append(number).append(copy).append(field).append(counter);
```
