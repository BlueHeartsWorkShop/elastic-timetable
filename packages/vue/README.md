# @blueheartsworkshop/elastic-timetable-vue

[한국어](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/packages/vue/README.ko.md)

Vue 3.5+ component for **elastic timetables** — booking grids where concurrent items stack inside a shared row that grows across every column in sync.

Full documentation: [Elastic Timetable Docs](https://blueheartsworkshop.github.io/elastic-timetable/docs/frameworks) · [Live Vue 3 Demo](https://blueheartsworkshop.github.io/elastic-timetable/demos/vue/)

## Install

```bash
npm install @blueheartsworkshop/elastic-timetable-vue
```

Requires Vue `^3.5.0`, ESM only, with TypeScript definitions included.

## Usage

```vue
<script setup lang="ts">
import "@blueheartsworkshop/elastic-timetable-vue/styles.css";
import {
  ElasticTimetable,
  type ElasticTimetableHandle,
  type ItemChangeEvent,
  type TimetableItem,
} from "@blueheartsworkshop/elastic-timetable-vue";
import { ref, useTemplateRef } from "vue";

interface Booking extends TimetableItem {
  readonly title: string;
}

const columns = [
  { id: "a", label: "Room A" },
  { id: "b", label: "Room B" },
];
const items = ref<Booking[]>([
  { id: "1", column: "a", start: "09:00", end: "09:30", title: "Kim · Fitting", order: 1 },
  { id: "2", column: "a", start: "09:00", end: "09:10", title: "Park · Setup", order: 2 },
]);
const tableRef = useTemplateRef<ElasticTimetableHandle>("table");

function onMove(event: ItemChangeEvent<TimetableItem>) {
  items.value = items.value.map((it) =>
    it.id === event.item.id ? { ...it, column: event.column, start: event.start, end: event.end } : it,
  );
}
</script>

<template>
  <ElasticTimetable
    ref="table"
    :items="items"
    :columns="columns"
    start="09:00"
    end="18:00"
    :step="10"
    resize-edges="both"
    @item-move="onMove"
  >
    <template #item="{ item }">
      <span>{{ (item as Booking).title }}</span>
    </template>
  </ElasticTimetable>
</template>
```

## Multi-view

Set `view` to `timetable` (default), `agenda`, `board`, or `month`. Configure the calendar with `monthOptions`. By default, month view groups items by the ISO date (`YYYY-MM-DD`) in `item.column`. Pass the `onMonthDayClick(day, info)` callback to make day numbers interactive.

```vue
<!-- Timetable (default) -->
<ElasticTimetable
  :items="items"
  :columns="columns"
  start="09:00"
  end="18:00"
  :step="10"
/>

<!-- Agenda — grouped list by column -->
<ElasticTimetable
  view="agenda"
  :items="items"
  :columns="columns"
  start="09:00"
  end="18:00"
  :step="10"
/>

<!-- Board — column cards layout -->
<ElasticTimetable
  view="board"
  :items="items"
  :columns="columns"
  start="09:00"
  end="18:00"
  :step="10"
/>

<!-- Month calendar -->
<ElasticTimetable
  view="month"
  :items="[{ id: 'session', column: '2026-12-10', start: '09:00', end: '09:30' }]"
  :columns="[]"
  start="00:00"
  end="24:00"
  :step="60"
  :month-options="{ year: 2026, month: 12, weekStartsOn: 1 }"
  :on-month-day-click="logDate"
/>
```

### Theming

Full parity with `@blueheartsworkshop/elastic-timetable-react`:

- `start` (card + duration bar with `maxBarLanes`) and `repeat` modes
- Nested multi-level column headers with sticky offsets and per-column `width` / `minWidth`
- Pointer, touch long-press (400 ms), and keyboard drag-to-move & start/end edge resize (`resizeEdges`)
- Disabled cells (`isCellDisabled`), string refusal reasons (`DropResult`), empty-area range selection (`@range-select`), and external HTML5 drops (`@external-drop`)
- 2D CSS Grid virtualization with scroll anchoring and `hidden="until-found"` Ctrl+F support
- Scoped slots (`#item`, `#time`, `#column-header`) plus render function prop fallbacks
- Imperative handle (`useTemplateRef`): `focusItem`, `scrollToTime`, `scrollToNow`, `scrollToColumn`
- Light/dark mode, RTL layout, print styles, and opt-in Astryx themes (`@blueheartsworkshop/elastic-timetable-vue/themes/astryx-neutral.css`, `-matcha.css`, `-y2k.css`)

## License

MIT
