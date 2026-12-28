# @blueheartsworkshop/elastic-timetable-svelte

[한국어](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/packages/svelte/README.ko.md)

Svelte 5 (Runes & Snippets) component for **elastic timetables** — booking grids where concurrent items stack inside a shared row that grows across every column in sync.

Full documentation: [Elastic Timetable Docs](https://blueheartsworkshop.github.io/elastic-timetable/docs/frameworks) · [Live Svelte 5 Demo](https://blueheartsworkshop.github.io/elastic-timetable/demos/svelte/)

## Install

```bash
npm install @blueheartsworkshop/elastic-timetable-svelte
```

Requires Svelte `^5.20.0`, ESM only, with TypeScript definitions included. The shipped `.svelte` component contains pure JavaScript so it works with or without a TypeScript preprocessor.

## Usage

```svelte
<script lang="ts">
  import "@blueheartsworkshop/elastic-timetable-svelte/styles.css";
  import {
    ElasticTimetable,
    type ElasticTimetableHandle,
    type ItemChangeEvent,
    type TimetableItem,
  } from "@blueheartsworkshop/elastic-timetable-svelte";

  interface Booking extends TimetableItem {
    readonly title: string;
  }

  const columns = [
    { id: "a", label: "Room A" },
    { id: "b", label: "Room B" },
  ];
  let items = $state.raw<Booking[]>([
    { id: "1", column: "a", start: "09:00", end: "09:30", title: "Kim · Fitting", order: 1 },
    { id: "2", column: "a", start: "09:00", end: "09:10", title: "Park · Setup", order: 2 },
  ]);
  let tableRef = $state.raw<ElasticTimetableHandle | undefined>(undefined);

  function onItemMove(event: ItemChangeEvent<TimetableItem>) {
    items = items.map((it) =>
      it.id === event.item.id ? { ...it, column: event.column, start: event.start, end: event.end } : it,
    );
  }
</script>

<ElasticTimetable
  bind:this={tableRef}
  {items}
  {columns}
  start="09:00"
  end="18:00"
  step={10}
  resizeEdges="both"
  {onItemMove}
>
  {#snippet item({ item: it })}
    <span>{(it as Booking).title}</span>
  {/snippet}
</ElasticTimetable>
```

## Multi-view

Set `view` to `timetable` (default), `agenda`, `board`, or `month`. Configure the calendar with `monthOptions`. By default, month view groups items by the ISO date (`YYYY-MM-DD`) in `item.column`. Pass the `onMonthDayClick(day, info)` callback to make day numbers interactive.

```svelte
<!-- Timetable (default) -->
<ElasticTimetable
  view="timetable"
  items={[{ id: "session", column: "2026-12-10", start: "09:00", end: "09:30" }]}
  columns={[]}
  start="09:00"
  end="18:00"
  step={10}
/>

<!-- Agenda — grouped list by column -->
<ElasticTimetable
  view="agenda"
  items={[{ id: "session", column: "2026-12-10", start: "09:00", end: "09:30" }]}
  columns={[]}
  start="09:00"
  end="18:00"
  step={10}
/>

<!-- Board — column cards layout -->
<ElasticTimetable
  view="board"
  items={[{ id: "session", column: "2026-12-10", start: "09:00", end: "09:30" }]}
  columns={[]}
  start="09:00"
  end="18:00"
  step={10}
/>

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
/>
```

## Features

Full parity with `@blueheartsworkshop/elastic-timetable-react`:

- `start` (card + duration bar with `maxBarLanes`) and `repeat` modes
- Nested multi-level column headers with sticky offsets and per-column `width` / `minWidth`
- Pointer, touch long-press (400 ms), and keyboard drag-to-move & start/end edge resize (`resizeEdges`)
- Disabled cells (`isCellDisabled`), string refusal reasons (`DropResult`), empty-area range selection (`onRangeSelect`), and external HTML5 drops (`onExternalDrop`)
- 2D CSS Grid virtualization with scroll anchoring and `hidden="until-found"` Ctrl+F support
- Svelte 5 Snippets (`item`, `time`, `columnHeader`)
- Imperative handle (`bind:this`): `focusItem`, `scrollToTime`, `scrollToNow`, `scrollToColumn`
- Light/dark mode, RTL layout, print styles, and opt-in Astryx themes (`@blueheartsworkshop/elastic-timetable-svelte/themes/astryx-neutral.css`, `-matcha.css`, `-y2k.css`)

## License

MIT
