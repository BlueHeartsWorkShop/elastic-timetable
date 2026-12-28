# @blueheartsworkshop/elastic-timetable-react

[Website and live demo](https://blueheartsworkshop.github.io/elastic-timetable/) · [Docs](https://blueheartsworkshop.github.io/elastic-timetable/docs/api) · [Storybook](https://blueheartsworkshop.github.io/elastic-timetable/storybook/) · [한국어](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/packages/react/README.ko.md)

A React 19 timetable for booking screens where many short appointments land on the same rooms at the same time. Rows use a fixed time step; when several items fall into one row, that row expands across every column and cards stack in order instead of squeezing side by side or overlapping.

![A timetable with three rooms: Studio A has three bookings at 09:00, so the 09:00 row is three lines tall in every room.](https://raw.githubusercontent.com/BlueHeartsWorkShop/elastic-timetable/main/docs/images/timetable-light.png)

Built on [`@blueheartsworkshop/elastic-timetable`](https://www.npmjs.com/package/@blueheartsworkshop/elastic-timetable) (re-exported here). Placement uses CSS Grid. Official [Vue 3.5+](https://www.npmjs.com/package/@blueheartsworkshop/elastic-timetable-vue) and [Svelte 5](https://www.npmjs.com/package/@blueheartsworkshop/elastic-timetable-svelte) packages share the same feature set and stylesheets.

> **Status:** early development (v0.x). The API may change.

## Install

```bash
npm install @blueheartsworkshop/elastic-timetable-react
```

Requires React 19 (`react` and `react-dom` peer dependencies). ESM only, with bundled TypeScript types.

## Usage

```tsx
import { ElasticTimetable } from "@blueheartsworkshop/elastic-timetable-react";
import "@blueheartsworkshop/elastic-timetable-react/styles.css";

const columns = [
  { id: "a", label: "Room A" },
  { id: "b", label: "Room B" },
];

const items = [
  { id: "1", column: "a", start: "09:00", end: "09:30", title: "Kim · Fitting", order: 1 },
  { id: "2", column: "a", start: "09:00", end: "09:10", title: "Park · Setup", order: 2 },
  { id: "3", column: "b", start: "09:10", end: "09:20", title: "Lee · Review" },
];

export function Schedule() {
  return (
    <ElasticTimetable
      items={items}
      columns={columns}
      start="09:00"
      end="18:00"
      step={10}
      mode="start"
      now={new Date()}
      onItemClick={(item) => console.log(item)}
      onCellClick={({ column, start }) => console.log(column, start)}
      renderItem={({ item }) => <strong>{item.title}</strong>}
    />
  );
}
```

Nested columns (e.g. days × rooms) use `children`, and items reference leaf column `id` values.

```ts
const columns = [
  {
    id: "mon",
    label: "Mon",
    children: [
      { id: "mon/a", label: "Room A" },
      { id: "mon/b", label: "Room B" },
    ],
  },
  { id: "tue", label: "Tue", children: [{ id: "tue/a", label: "Room A" }] },
];
// Item: { column: "mon/a", ... }
```

### Main props

| Prop                | Type                                    | Default                   | Description                                                  |
| ------------------- | --------------------------------------- | ------------------------- | ------------------------------------------------------------ |
| `items`             | `TimetableItem[]`                       | —                         | `{ id, column, start, end, order? }` plus custom fields      |
| `columns`           | `ColumnDef[]`                           | —                         | `{ id, label?, width?, minWidth?, children? }`               |
| `start` / `end`     | `TimeInput`                             | —                         | Visible axis range (`end` exclusive)                         |
| `step`              | `number`                                | —                         | Row size in minutes                                          |
| `mode`              | `"start" \| "repeat"`                   | `"start"`                 | Multi-row item display mode                                  |
| `maxBarLanes`       | `number`                                | `Infinity`                | Max duration-bar lanes per column in `"start"` mode          |
| `now`               | `TimeInput \| null`                     | —                         | Highlights the row containing this time                      |
| `renderItem`        | `({ item, placement }) => ReactNode`    | `item.title` or `item.id` | Card content renderer                                        |
| `itemClassName`     | `(item) => string \| undefined`         | —                         | Extra class on cards and duration bars                       |
| `cellClassName`     | `(cell, col) => string \| undefined`    | —                         | Extra class on body cells                                    |
| `onItemClick`       | `(item, placement, info) => void`       | —                         | Makes cards buttons (`info`: `anchor`, `point`, `via`)       |
| `onItemContextMenu` | `(item, placement, info) => void`       | —                         | Right click, `ContextMenu` key, `Shift+F10`                  |
| `onItemMove`        | `(event) => void`                       | —                         | Pointer/touch/keyboard move (controlled)                     |
| `onItemResize`      | `(event) => void`                       | —                         | Resize handle / keyboard resize (`ItemChangeEvent`)          |
| `resizeEdges`       | `"end" \| "start" \| "both"`            | `"end"`                   | Edges exposing resize handles                                |
| `canDropItem`       | `(event) => DropResult`                 | —                         | Return `false` or a refusal reason string                    |
| `canDragItem`       | `(item, kind) => boolean`               | —                         | Lock individual items                                        |
| `isCellDisabled`    | `(cell, column) => boolean`             | —                         | Disables empty clicks and refuses drops/selections           |
| `onRangeSelect`     | `(event: RangeSelectEvent) => void`     | —                         | Empty-cell drag or `Shift+Arrow` range select                |
| `onExternalDrop`    | `(event: ExternalDropEvent) => void`    | —                         | Accepts HTML5 `DragEvent` drops                              |
| `onCellClick`       | `({ column, row, start, end }) => void` | —                         | Makes empty cells buttons                                    |
| `ref`               | `Ref<ElasticTimetableHandle>`           | —                         | `focusItem`, `scrollToTime`, `scrollToNow`, `scrollToColumn` |
| `virtualize`        | `"auto" \| boolean`                     | `"auto"`                  | 2D virtualization & `Ctrl+F` from 1,500 cells                |

Full props, keyboard shortcuts, accessibility, RTL, print, and core API: [React component API](https://blueheartsworkshop.github.io/elastic-timetable/docs/api).

### Multi-view

Set `view` to `timetable` (default), `agenda` (grouped list), `board` (column cards), or `month` (calendar). Configure the calendar with `monthOptions`. By default, month view groups items by the ISO date (`YYYY-MM-DD`) in `item.column`. Pass the `onMonthDayClick(day, info)` callback to make day numbers interactive.

```tsx
<!-- Timetable (default) -->
<ElasticTimetable items={items} columns={columns} start="09:00" end="18:00" step={10} />

<!-- Agenda — grouped list by column -->
<ElasticTimetable view="agenda" items={items} columns={columns} start="09:00" end="18:00" step={10} />

<!-- Board — column cards layout -->
<ElasticTimetable view="board" items={items} columns={columns} start="09:00" end="18:00" step={10} />

<!-- Month calendar -->
<ElasticTimetable
  view="month"
  items={[{ id: "session", column: "2026-12-10", start: "09:00", end: "09:30" }]}
  columns={[]}
  start="00:00"
  end="24:00"
  step={60}
  monthOptions={{ year: 2026, month: 12, weekStartsOn: 1 }}
  onMonthDayClick={(day) => console.log(day.date)}
/>;
```

See the [API reference](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/packages/react/docs/api.md) and [framework guide](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/packages/react/docs/frameworks.md) for options and adapter setup.

### Theming

Plain CSS customized with `--et-*` variables on `.et` or any ancestor. Follows the OS color scheme by default; override with `et--light` / `et--dark` or `--et-color-scheme: light | dark`.

```css
.my-schedule {
  --et-line-height: 1.5rem;
  --et-column-min-width: 12rem;
  --et-card-bg: light-dark(#fff3bf, #3d2e00);
  --et-bar: #f59f00;
}
```

All variables: [Theming and dark mode](https://blueheartsworkshop.github.io/elastic-timetable/docs/theming). Ships the [Astryx](https://github.com/facebook/astryx) bridge (`themes/astryx.css`, `.et-theme-astryx`) and standalone presets (`themes/astryx-neutral.css`, `themes/astryx-matcha.css`, `themes/astryx-y2k.css`).

## Links

- [Project README](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/README.md) ([한국어](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/README.ko.md))
- [Website and docs](https://blueheartsworkshop.github.io/elastic-timetable/) · [Storybook](https://blueheartsworkshop.github.io/elastic-timetable/storybook/)
- [Layout behavior specification](https://blueheartsworkshop.github.io/elastic-timetable/docs/behavior) · [Rendering performance](https://blueheartsworkshop.github.io/elastic-timetable/docs/performance)
- [Changelog](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/CHANGELOG.md)
- [Repository and issues](https://github.com/BlueHeartsWorkShop/elastic-timetable)

## License

MIT
