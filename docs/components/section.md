# Section

`createSection(options?, ownerDocument?)` groups related content in a native section element. Unlike Card, it is not an individual article or visual surface. It has no background, border, elevation, footer or padding. Children are arranged vertically with the fixed medium spacing token.

```ts
const section = createSection({
  title: "Preferences",
  headingLevel: 2
});

section.append(createElement("p", { text: "General settings" }));
root.append(section);
section.setProps({ title: "Settings" });
```

The title defaults to an empty string and can be updated through setProps. The heading is hidden and the accessible region name removed when the title is empty or contains only whitespace. Named sections expose a native region landmark through aria-label.

Heading level is a construction option from 1 to 6, defaulting to 2. It controls document semantics, not visual sizing. Choose the appropriate level for the surrounding heading hierarchy. It is not an updatable property.

Append managed children directly to the section. Changing its title preserves the heading node, existing children and their ownership. Disposal releases the heading and all owned content. Combine Section with Surface if a background or outer padding is needed.
