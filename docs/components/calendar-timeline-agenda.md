# Calendar, Timeline and Agenda

Calendar displays a Gregorian month with selectable dates, optional date bounds and marked days. Dates use YYYY-MM-DD; month uses YYYY-MM. Date arithmetic is performed in UTC so civil dates do not shift with time zones. Today's date uses the user's local day. Week start defaults to Sunday (0); Monday is 1. Locale controls localized weekday and month labels.

```js
const calendar = UI.createCalendar({
  month: "2028-02", selected: "2028-02-15",
  min: "2028-02-01", max: "2028-03-31",
  weekStartsOn: 1, markedDates: ["2028-02-20"],
  onChange: date => console.log(date)
});
root.append(calendar);
```

Arrow keys move date focus, Home and End move within the week, PageUp and PageDown move by month (Shift moves by year), and Enter or Space selects. Month navigation invokes onMonthChange; selection invokes onChange only on a change. setProps updates all options without invoking callbacks. Marked days use semibold text and an accessible label. Calendar is a date selection surface, not an event scheduler.

Timeline displays entries in supplied order, with optional time labels and descriptions. It does not parse arbitrary time strings.

```js
root.append(UI.createTimeline({ items: [
  { id: "start", title: "Started", time: "9:00 AM" },
  { id: "finish", title: "Finished", description: "All tasks complete" }
]}));
```

Agenda groups entries by civil date in ascending order, retaining supplied order within each day. Optional from and to filter inclusively. Time is a display label, not a sortable timestamp. Supply onSelect for interactive entries or omit it for static content.

```js
root.append(UI.createAgenda({ items: [
  { id: "review", date: "2028-02-20", title: "Review", time: "10:00 AM" }
], from: "2028-02-01", to: "2028-02-29" }));
```

All use fixed library tokens, managed resources and setProps. Agenda and Timeline replace display rows when their item collections change; arbitrary interactive child content is not supported inside those rows. No external calendar library is required.
