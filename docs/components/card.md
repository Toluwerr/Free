# Card

`createCard(options?, ownerDocument?)` creates a self-contained article with a heading, description, content region and optional footer. Unlike Surface, Card has a defined internal structure for presenting a distinct item.

```ts
const card = createCard({
  title: "Notes",
  description: "Your saved documents"
});

card.content.append(createElement("p", { text: "No documents yet." }));
card.footer.append(createElement("button", { text: "Create" }));
root.append(card);
card.setProps({ title: "Documents" });
```

Properties are title and description (empty strings by default) and variant (standard, inset, raised or transparent; standard by default). The card uses regular surface density and the fixed typography tokens. It exposes managed content and footer regions. Append body content and footer actions to these regions rather than the outer article. Empty regions are hidden; their visibility updates when direct child nodes are added or removed. Headings use h3; use Surface and semantic elements directly if the document requires a different heading level.

Card is not an interactive button. Place actual buttons or links inside it. Property changes preserve the content, footer, focus and DOM identity. Disposal releases all owned regions and their resources.
