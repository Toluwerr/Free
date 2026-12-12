# Toolbar

`createToolbar(options?, ownerDocument?)` groups related actions into leading and trailing regions. It is transparent and can be composed inside a panel, surface or standalone layout. It does not own the actions' appearance.

```ts
const toolbar = createToolbar({ label: "Document actions" });
toolbar.leading.append(createElement("button", { text: "Save" }));
toolbar.trailing.append(createElement("button", { text: "Export" }));
root.append(toolbar);
```

The label defaults to Actions. Orientation is horizontal by default and can be changed to vertical with setProps. Horizontal groups wrap when space is limited. Trailing actions align to the far edge of the main axis when space is available.

The native buttons and links within each group participate in a single roving tab stop. Arrow keys move between enabled actions with wrapping, and Home and End move to the first and last actions. Horizontal navigation respects text direction. Nested toolbars, tab lists and panels, trees, menus, radio groups, dialogs and navigation landmarks manage their own keyboard scope. Text fields retain their native keyboard behavior and ordinary tab order. Custom composite widgets should provide their appropriate semantic boundary. Provide accessible names for action controls.

A mutation observer reconciles additions, removals and availability changes. Original tabindex attributes are restored when actions leave the toolbar or the toolbar is disposed. The observer and event listeners are owned by the managed lifecycle. Hidden or disabled buttons and links are excluded. Toolbar does not implement overflow menus or automatic action prioritization.
