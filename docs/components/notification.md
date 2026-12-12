# Notification

`createNotification(parent, options)` mounts a dismissible feedback message inside a connected managed element or root.

```ts
const notification = createNotification(root, {
  title: "Changes saved",
  description: "Your project is up to date.",
  tone: "success"
});

notification.dismiss();
```

Title is required. Description defaults to empty. The fixed tones are info, success and error. Their icons distinguish the message type; errors also use the danger foreground. The message uses a polite status region, or an alert for errors, with the close control outside the live region.

Notifications persist by default. Set duration to a positive number of milliseconds for automatic dismissal. The timer pauses during pointer hover or keyboard focus and resumes with the remaining duration. Changing duration restarts the countdown, or disables expiration when set to null. Use persistent notifications for important messages.

The built-in close button and timeout dispose the notification and report their reason to onDismiss. Programmatic dismiss or dispose does not invoke this callback. When dismissal removes keyboard focus, the component attempts to restore the element focused before creation. Disposal clears outstanding timers and all managed listeners.

The parent must be connected when the notification is created. Placement and stacking belong to the consumer: use a normal layout container or a separately positioned managed stack. No global queue, fixed viewport placement, arbitrary colors or animation is included.
