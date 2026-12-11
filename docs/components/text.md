# Text

`createText(options?, ownerDocument?)` creates plain text using fixed typography and semantic colors.

```ts
const heading = createText({
  text: "Workspace",
  as: "h1",
  variant: "title"
});

const caption = createText({
  text: "Last updated today",
  variant: "caption",
  tone: "secondary"
});

root.append(heading).append(caption);
caption.setProps({ text: "Last updated just now" });
```

| Property | Values | Default |
| --- | --- | --- |
| text | Plain string | Empty string |
| variant | body, caption, label, heading, title | body |
| tone | default, secondary, accent, danger | default |
| truncate | Boolean | false |
| as | span, p, h1 through h6, strong, em, small | span |

The native tag is selected at construction and cannot be changed through setProps. Choose a semantic heading level independently of its visual variant. Label is a typography variant, not an associated form label. Strong and em retain their semantic meaning. Strong uses the fixed semibold weight.

Text is rendered through a managed text node rather than HTML interpretation. Normal text wraps, including long unbroken strings. Truncation uses single-line ellipsis and block layout; the parent or layout sizing must constrain the width. Disabling truncation restores natural display. The full text remains available in the DOM. No arbitrary font, size, color or weight overrides are supported.
