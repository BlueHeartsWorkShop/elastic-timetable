# Elastic Timetable Web Component

[한국어](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/packages/wc/README.ko.md)

`@blueheartsworkshop/elastic-timetable-wc` provides a framework-free timetable whose rows grow to stack concurrent bookings.

```js
import { defineElasticTimetableElement } from "@blueheartsworkshop/elastic-timetable-wc";
import "@blueheartsworkshop/elastic-timetable-wc/styles.css";

defineElasticTimetableElement();

const timetable = document.createElement("elastic-timetable");
Object.assign(timetable, {
  start: "09:00",
  end: "17:00",
  step: 15,
  columns: [{ id: "studio", label: "Studio" }],
  items: [{ id: "session", column: "studio", start: "09:00", end: "09:30" }],
});
timetable.addEventListener("et-item-move", ({ detail }) => {
  console.log(detail);
});
document.body.append(timetable);
```

The element supports these HTML option attributes:

- Time and layout: `start`, `end`, `step`, `mode`, `min-lines`, `max-bar-lanes`, `now`, `now-indicator`, `responsive`
- Virtualization and search: `virtualize`, `virtualize-threshold`, `find-in-page`
- Labels and columns: `pinned-top-label`, `column-footer-label`, `time-column-label`, `resizable-columns`, `collapse-empty-ranges`, `collapsed-group-ids`, `default-collapsed-group-ids`

The element also observes `dir` and `aria-label`. The two group ID attributes accept comma-separated lists.
Use JavaScript properties for other options such as `resizeEdges`, data arrays, renderers, and guards.
Renderers return a string, a DOM node, or `null`. Edit events report proposed changes. Update `items`,
`columns`, or `selectedIds` to apply them. Call `refresh()` after mutating data in place.

To activate an event-driven feature, set its callback property or attach a listener directly to
`<elastic-timetable>`. Activate the feature this way before handling its events through ancestor delegation. Custom events bubble to ancestors.

## Multi-view

Set `view` to `timetable` (default), `agenda`, `board`, or `month`. Configure the calendar with `monthOptions`. By default, month view groups items by the ISO date (`YYYY-MM-DD`) in `item.column`. Enable day buttons on the existing `timetable` element with `onMonthDayClick(day, info)` or a direct `et-month-day-click` listener. The event detail is `{ day, info }`.

```js
Object.assign(timetable, {
  view: "month",
  items: [{ id: "session", column: "2026-12-10", start: "09:00", end: "09:30" }],
  monthOptions: { year: 2026, month: 12, weekStartsOn: 1 },
});
timetable.addEventListener("et-month-day-click", ({ detail }) => {
  console.log(detail.day.date);
});
```

### Sub-section: View options

- **`view="timetable"`** (default) — Standard timetable grid where rows grow elastically
- **`view="agenda"`** — Grouped list view, items arranged by column with optional `includeEmptyColumns`
- **`view="board"`** — Column cards layout, cards arranged by column with optional `includeEmptyColumns`
- **`view="month"`** — Month calendar view, groups items by ISO date (`YYYY-MM-DD`) in `item.column`, with `onMonthDayClick` for interactive day buttons

### Pinned-top options

- `pinnedTopItemClassName(item)` returns an optional CSS class for the pinned card.
- `getPinnedTopItemText(item)` returns the label for pinned-card drag announcements. It defaults to the item's string `title` or its `id`. Use `renderPinnedTopItem` to customize visible card content.

| Callback property                        | Custom event                      | `event.detail`   |
| ---------------------------------------- | --------------------------------- | ---------------- |
| `onPinnedTopItemClick(item, info)`       | `et-pinned-top-item-click`        | `{ item, info }` |
| `onPinnedTopItemDoubleClick(item, info)` | `et-pinned-top-item-double-click` | `{ item, info }` |
| `onPinnedTopCellClick(column)`           | `et-pinned-top-cell-click`        | `LeafColumn`     |

## Styles and registration

The element renders in light DOM. Set `--et-*` variables on the element or an ancestor, and import an Astryx
preset from `@blueheartsworkshop/elastic-timetable-wc/themes/` to apply it in the same way as with the core stylesheet.
Importing the package is safe in Node. Register the element in the browser with `defineElasticTimetableElement()`.
