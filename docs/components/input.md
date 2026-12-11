# Input

`createInput(options, ownerDocument?)` creates a native single-line input.

```ts
const input = createInput({
  label: "Project name",
  placeholder: "Enter a name",
  onInput: value => updateName(value)
});

root.append(input);
input.setProps({ value: "Workspace" });
```

Label is required and provides the accessible name. Compose visible labels and validation messages separately when needed. The native input type is chosen at construction: text (default), search, email, password, tel, url or number. Values are strings, including numeric input values, so an empty field is distinguishable from zero. Native value sanitization applies; programmatic values that would be changed by the browser are rejected.

Size accepts small, medium (default) and large. Value, placeholder and name default to empty strings. Disabled, readOnly, required and invalid default to false. Invalid supplies an accessible invalid state and fixed error styling; it is not a custom validation engine. Required and input type retain the browser's built-in validation. Use the native element for additional form attributes such as min, max, step or autocomplete.

onInput receives the current value and native event when the user edits. onChange receives the value and native commit event. The property snapshot is synchronized before callbacks. Programmatic setProps updates do not emit either event. Unrelated updates and ordinary typing do not rewrite the existing DOM value, preserving the caret and native editing behavior.

Native form reset restores the initial default value; the application must synchronize the property snapshot with setProps after a form reset or direct native value assignment. No automatic width expansion, custom keyboard, or masking engine is included. Use layout sizing to choose a width. The shared field stylesheet follows managed composition and is released on disposal.
