# Composition and integration boundaries

The library contains 39 components across seven groups. All use the same managed element contract, fixed token system and existing layout primitives. A root can contain multiple independent components without a window or application framework.

## Compose through ownership

```ts
const root = createRoot(document.body, { isolate: true });
applyTheme(root);

const panel = createPanel({ title: "Project settings" });
const toolbar = createToolbar({ label: "Project actions" });
const tabs = createTabs([
  { id: "general", label: "General" },
  { id: "advanced", label: "Advanced" }
]);
const name = createInput({ label: "Project name" });
const description = createTextarea({ label: "Description" });

const fields = createStack({ gap: 12 });
fields.append(name).append(description);
tabs.getContent("general").append(fields);
toolbar.leading.append(createButton({ label: "Save", onClick: () => {
  createNotification(panel.content, {
    title: "Changes saved",
    tone: "success"
  });
} }));
panel.actions.append(toolbar);
panel.content.append(tabs);
root.append(panel);
```

Use content, actions, footer or getContent when documented instead of appending into a component's private structure. Native inputs, images, progress elements and other void or specialized native elements are not general containers. Managed append transfers ownership; dispose recursively releases owned children, registered styles, listeners and other resources. Detached elements remain active until disposed.

## Shared behavior

- Set component state through setProps. For input and textarea, user edits synchronize the property snapshot even when callbacks are absent. Native form reset and direct DOM value assignments still require explicit application synchronization.
- Use setLayoutSize and stack or grid containers to arrange components. Fixed visual tokens remain unchanged. Component geometry defaults are not a replacement for layout constraints.
- Toolbar, Tabs, Tree View, Radio Group and other composite controls own their local keyboard behavior. Do not replace their internal tabindex or ARIA attributes to control selection.
- Button and Icon Button share one renderer; Input, Textarea, Select and Combobox share field styles; Radio Group and Segmented Control share native selection logic; Dialog and Drawer share modal lifecycle. Progress Bar and Spinner both expose loading semantics but serve different visual purposes. Skeleton is decorative and must not substitute for a loading announcement.

## Overlay boundaries

Anchored overlays use native popovers and the document dismissal stack. Popover, Context Menu and Tooltip are associated with a managed trigger or target; Combobox creates its own results overlay. Their factory attaches the floating surface to the root. Dialog and Drawer mount native modal surfaces directly to the root, and Notification mounts into a connected managed parent.

Root-mounted nonmodal overlays anchored inside a native modal remain an unresolved integration limitation: a sibling popover can be rendered outside the modal's interactive subtree. Use native Select or ordinary fields within a modal until nested-overlay ownership and dismissal are verified. Do not work around browser modality by removing inertness or moving private DOM nodes manually.

## Remaining validation

The inventory and its documentation are complete. Individual component verification uses Chromium. Cross-component regression coverage is added for shared field state, scoped tooltip appearance, keyboard isolation, and ownership. Distribution and existing-document integration are covered by [Integration](integration.md). Native DOM adoption, runtime capabilities and independent-root lifecycle have dedicated regression coverage. Nested modal overlays, additional browser engines, mobile layouts, motion and performance remain subject to release validation. No new public components or theme customization are required for this review.
