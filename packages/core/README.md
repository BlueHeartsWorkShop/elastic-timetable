# @blueheartsworkshop/elastic-timetable

[Website and docs](https://blueheartsworkshop.github.io/elastic-timetable/) · [Core API](https://blueheartsworkshop.github.io/elastic-timetable/docs/api#using-the-core-directly) · [한국어](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/packages/core/README.ko.md)

The framework-free, zero-dependency layout engine behind `elastic-timetable`. Rows share a fixed time step; when several items land in the same row, that row expands across every column and cards stack in order.

Provides layout calculation, framework-free DOM controllers (`./dom`), and shared stylesheets (`./styles.css`, `./themes/*.css`). For ready-made components, use [`@blueheartsworkshop/elastic-timetable-react`](https://www.npmjs.com/package/@blueheartsworkshop/elastic-timetable-react), [`@blueheartsworkshop/elastic-timetable-vue`](https://www.npmjs.com/package/@blueheartsworkshop/elastic-timetable-vue), or [`@blueheartsworkshop/elastic-timetable-svelte`](https://www.npmjs.com/package/@blueheartsworkshop/elastic-timetable-svelte).

> **Status:** early development (v0.x). The API may change.

## Install

```bash
npm install @blueheartsworkshop/elastic-timetable
```

ESM only, with bundled TypeScript types.

## Usage

```ts
import { computeLayout } from "@blueheartsworkshop/elastic-timetable";

const columns = [
  { id: "a", label: "Room A" },
  { id: "b", label: "Room B" },
];

const items = [
  { id: "1", column: "a", start: "09:00", end: "09:30", title: "Kim · Fitting", order: 1 },
  { id: "2", column: "a", start: "09:00", end: "09:10", title: "Park · Setup", order: 2 },
  { id: "3", column: "b", start: "09:10", end: "09:20", title: "Lee · Review" },
];

const layout = computeLayout(items, columns, {
  start: "09:00",
  end: "18:00",
  step: 10,
  mode: "start",
  maxBarLanes: 3,
});

layout.rows; // [{ index, start, end, lines }] (lines = row height in cards)
layout.placements; // cards { row, line, columnIndex, ... } and bars { rowStart, rowEnd, lane, ... }
layout.hiddenBars; // bars omitted per column by maxBarLanes
layout.skipped; // items outside range or in unknown columns
```

Feed the output into React 18, Angular, Solid, plain DOM/Canvas, or any other renderer.

- **Time input:** numeric minutes, `"HH:mm"`, ISO strings, `Date`, `Temporal`, and dayjs/Moment objects.
- **Stacking order:** sorted by `order` ascending, preserving input order on ties.
- **`mode`:** `"start"` places one card plus a vertical duration bar; `"repeat"` repeats the card in every covered row.
- **Nested columns and widths:** use `children` for multi-level headers (e.g. days × rooms) and optional leaf `width`/`minWidth`.

See the [layout behavior specification](https://blueheartsworkshop.github.io/elastic-timetable/docs/behavior) for every numbered rule (`R1`–`V12`).

## Multi-view

`computeMonthGrid(items, columns?, options?)` returns seven-column calendar `weeks` and skipped items for your renderer. Dates come from `item.column` (`YYYY-MM-DD`) by default and can be resolved with `getItemDate`.

Set `view` to `timetable` (default), `agenda` (grouped list), `board` (column cards), or `month` (calendar) in the adapter packages. Configure the calendar with `monthOptions`. By default, month view groups items by the ISO date (`YYYY-MM-DD`) in `item.column`. Pass the `onMonthDayClick(day, info)` callback to make day numbers interactive.

```ts
import { computeMonthGrid } from "@blueheartsworkshop/elastic-timetable";

const { weeks } = computeMonthGrid([{ id: "session", column: "2026-12-10", start: "09:00", end: "09:30" }], [], {
  year: 2026,
  month: 12,
  weekStartsOn: 1,
});
```

## Links

- [Project README](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/README.md) ([한국어](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/README.ko.md))
- [Changelog](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/CHANGELOG.md)
- [Repository and issues](https://github.com/BlueHeartsWorkShop/elastic-timetable)

## License

MIT
