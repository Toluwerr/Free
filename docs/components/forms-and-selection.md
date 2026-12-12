# Forms, files and selection

Factories use the existing managed lifecycle. All except FormField accept an optional owner document as the final argument. FormField derives its document from the supplied control.

| Factory | Contract |
| --- | --- |
| createFilePicker | label, accept, multiple, disabled, required, name, onChange(files). Native file input. Read files and clear() on the handle. Accept is a chooser hint, not security validation. |
| createFileDropzone | label, description, accept, multiple, disabled, onFiles(files), onReject(files). Native chooser and drop target. Filters extension, MIME and wildcard MIME rules, rejects additional files in single-file mode, clears the chooser after selection. Does not upload or read bytes. |
| createFormField | createFormField(control, options). Transfers ownership of a managed native input, select or textarea and supplies visible label, description, error and required state. Update these presentation and validation attributes through FormField, not the child field props. |
| createFieldset | label, disabled. Native fieldset and legend; append managed controls to content. Disabled fieldsets inherit native form behavior. |
| createColorPicker | label, value (six-digit hex), disabled, onChange(value). Native color dialog plus editable hex field. Invalid committed hex restores the value. Does not change library tokens. |
| createCircularProgress | label, value, max, size, showValue. Determinate circular progress with accessible numeric state. |
| createRatingControl | label, value, max (1 through 10), step (0.5 or 1), disabled, onChange(value). Native slider with full and half-star display and accessible rating text. |
| createSelectionSummary | count, total (or null), label, onClear. Announces selection count; consumer owns selection and supplies updates. |
| createCountdown | label, duration (positive integer milliseconds), disabled, onFinish. Monotonic countdown with start, pause, reset, remaining and running. Duration changes reset the timer. Disabling controls does not pause it. Disposal stops the timer. |

File selection callbacks receive File objects only; content validation and any subsequent file operation belong to the consumer. For drag-and-drop, MIME and extension matching is only a usability filter. Rating and progress are independent of any application data source.

```js
const progress = UI.createCircularProgress({ label: "Completion", value: 70 });
const rating = UI.createRatingControl({ label: "Rating", value: 3.5 });
const files = UI.createFileDropzone({ label: "Attachments", accept: ".txt", multiple: true, onFiles: items => console.log(items) });
root.append(progress).append(rating).append(files);
```
