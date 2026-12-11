# Accordion

`createAccordion(items, options?, ownerDocument?)` groups collapsible content sections.

```ts
const accordion = createAccordion([
  { id: "general", title: "General" },
  { id: "advanced", title: "Advanced" }
], { expanded: ["general"] });

accordion.getContent("general").append(generalSettings);
accordion.getContent("advanced").append(advancedSettings);
root.append(accordion);
```

Items have unique IDs and nonempty titles. The item inventory and titles are established at creation. Each content region accepts arbitrary managed children.

By default all sections are closed and only one section can be open at a time. Set multiple to true to allow simultaneous expansion. The expanded property is a readonly array of item IDs; use a new array when updating it. To switch to single expansion while several sections are open, provide a valid expanded array in the same update. onChange receives the next expanded array after a user action. Programmatic updates do not call it.

Native buttons support Enter and Space, normal tab navigation, Up and Down arrows between headings, and Home and End. Headers use heading level 3 and expose expanded state and their controlled content. If a programmatic update closes a region containing focus, focus returns to its header.

Collapsed content remains mounted, preserving values and managed ownership. Expansion is immediate. No custom styling, dynamic item management or animation API is introduced. Disposing the accordion releases all its managed sections and event bindings.
