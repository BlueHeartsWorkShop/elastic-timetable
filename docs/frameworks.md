# Vue, Svelte & Web Component guides

[한국어](./frameworks.ko.md)

`@blueheartsworkshop/elastic-timetable-vue` (Vue `^3.5.0`) and `@blueheartsworkshop/elastic-timetable-svelte` (Svelte `^5.20.0`, Runes & Snippets) provide the **exact same feature set** as `@blueheartsworkshop/elastic-timetable-react` — all three packages share `@blueheartsworkshop/elastic-timetable/dom` controllers and `@blueheartsworkshop/elastic-timetable/styles.css`.

- Live Vue 3 demo: [elastic-timetable Vue 3 Demo](https://blueheartsworkshop.github.io/elastic-timetable/demos/vue/)
- Live Svelte 5 demo: [elastic-timetable Svelte 5 Demo](https://blueheartsworkshop.github.io/elastic-timetable/demos/svelte/)

## Package matrix

| Framework     | Package                                        | Minimum version      | Custom rendering                                                                                                                                                           | Event handling                                                                                                                                                                                                                                                                                                                    | Imperative handle |
| ------------- | ---------------------------------------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| React         | `@blueheartsworkshop/elastic-timetable-react`  | React `^19.0.0`      | `renderItem`, `renderPinnedTopItem`, `renderCollapsedRange`, `renderTime`, `renderColumnHeader(cell, meta)`, `renderColumnFooter(col, meta)`                               | `onItemMove`, `onItemResize`, `onItemReorder`, `onItemMoveToPinnedTop`, `onPinnedTopItemSchedule`, `onPinnedTopItemMove`, `onCollapsedRangeToggle`, `onItemDoubleClick`, `onCellDoubleClick`, `onHeaderClick`, `onItemHover`, `onRangeSelect`, `onExternalDrop`, `onColumnResize`, `onColumnReorder`                              | `ref`             |
| Vue           | `@blueheartsworkshop/elastic-timetable-vue`    | Vue `^3.5.0`         | `#item`, `#pinned-top-item`, `#collapsed-range`, `#time`, `#column-header="{ cell, meta }"`, `#column-footer="{ column, meta }"` (plus `render*` props)                    | `@item-move`, `@item-resize`, `@item-reorder`, `@item-move-to-pinned-top`, `@pinned-top-item-schedule`, `@pinned-top-item-move`, `@collapsed-range-toggle`, `@item-double-click`, `@cell-double-click`, `@header-click`, `@item-hover`, `@range-select`, `@external-drop`, `@column-resize`, `@column-reorder` (or `:on-*` props) | `useTemplateRef`  |
| Svelte        | `@blueheartsworkshop/elastic-timetable-svelte` | Svelte `^5.20.0`     | `{#snippet item}`, `{#snippet pinnedTopItem}`, `{#snippet collapsedRange}`, `{#snippet time}`, `{#snippet columnHeader(cell, meta)}`, `{#snippet columnFooter(col, meta)}` | `onItemMove`, `onItemResize`, `onItemReorder`, `onItemMoveToPinnedTop`, `onPinnedTopItemSchedule`, `onPinnedTopItemMove`, `onCollapsedRangeToggle`, `onItemDoubleClick`, `onCellDoubleClick`, `onHeaderClick`, `onItemHover`, `onRangeSelect`, `onExternalDrop`, `onColumnResize`, `onColumnReorder`                              | `bind:this`       |
| Web Component | `@blueheartsworkshop/elastic-timetable-wc`     | ESM, Custom Elements | `render*` properties (`string \| Node \| null`)                                                                                                                            | `on*` properties or `et-*` `CustomEvent`s                                                                                                                                                                                                                                                                                         | Element methods   |
| Any / DOM     | `@blueheartsworkshop/elastic-timetable`        | ESM / Node 22+       | Your renderer + `/dom` controllers                                                                                                                                         | Direct callbacks                                                                                                                                                                                                                                                                                                                  | Direct DOM        |

Every package re-exports core utilities (`computeLayout`, `flattenColumns`, `toMinutes`, `formatMinutes`, `moveSpan`, `resizeSpan`, `applyItemReorder`, `applyPinnedTopMove`, `applyColumnResize`, `applyColumnReorder`, `groupPinnedTopItems`, `resolveBackgroundRanges`, `computeCollapsedRanges`, `computeNowIndicator`, `defaultCollapsedRangeLabel`, `defaultDragMessage`, `enMessages`, `koMessages`, `jaMessages`, `arMessages`, `resolveMessages`, `createIntlTimeAdapter`, `resolveTimeAdapter`, `defaultTimeAdapter`) and ships its own standalone `./styles.css` and `./themes/astryx*.css` files. All three framework adapters share `activeItemId`, card/bar/overnight linked highlight sync, default `+N` `hiddenBars` header badges, sticky `pinnedTopItems` bands with bidirectional drag, `backgroundRanges`, `collapseEmptyRanges`, `nowIndicator` (`"row" | "line"`), pinned columns, sticky column summary footers, interactive column width resize (`resizableColumns`) and sibling reordering (`canReorderColumn`), `role="list"` / `role="listitem"` (`aria-posinset` / `aria-setsize`), and the `messages` i18n prop (including `arMessages`).

All three adapters also accept the same `timeAdapter` object: pass `timeAdapter={timeAdapter}` in React, bind `:time-adapter="timeAdapter"` in Vue 3.5+, and pass `{timeAdapter}` in Svelte 5. See [Time formatting and `TimeAdapter`](./api.md#time-formatting-and-timeadapter).

All four adapters support collapsible column groups, highlights for bookings that share a `groupId`, indicators for `bufferBefore` and `bufferAfter`, and the `responsive` preset. Each package also exports `findAvailableSlots`, `AvailableSlot`, and `FindAvailableSlotsOptions`.

## Pinned-top parity

Pinned-top card options and events are available in all four adapters. The item events of the Web Component carry `{ item, info }`; `et-pinned-top-cell-click` carries the `LeafColumn`.

| React                        | Vue 3.5+                        | Svelte 5                     | Web Component                                                    |
| ---------------------------- | ------------------------------- | ---------------------------- | ---------------------------------------------------------------- |
| `pinnedTopItemClassName`     | `pinnedTopItemClassName`        | `pinnedTopItemClassName`     | `pinnedTopItemClassName`                                         |
| `getPinnedTopItemText`       | `getPinnedTopItemText`          | `getPinnedTopItemText`       | `getPinnedTopItemText`                                           |
| `onPinnedTopItemClick`       | `@pinned-top-item-click`        | `onPinnedTopItemClick`       | `onPinnedTopItemClick` / `et-pinned-top-item-click`              |
| `onPinnedTopItemDoubleClick` | `@pinned-top-item-double-click` | `onPinnedTopItemDoubleClick` | `onPinnedTopItemDoubleClick` / `et-pinned-top-item-double-click` |
| `onPinnedTopCellClick`       | `@pinned-top-cell-click`        | `onPinnedTopCellClick`       | `onPinnedTopCellClick` / `et-pinned-top-cell-click`              |

## Undo / redo history

`createScheduleHistory` is the same store in every framework; only the subscription differs. All three packages also export `historyKeyAction` and `applyItemChange`.

| Framework     | Read the snapshot                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------------------ |
| React         | `useSyncExternalStore(history.subscribe, history.getSnapshot)`                                         |
| Vue 3.5+      | `shallowRef(history.getSnapshot())`, updated by `history.subscribe` and released with `onScopeDispose` |
| Svelte 5      | `$state.raw(history.getSnapshot())`, subscribed inside an `$effect` that returns the unsubscribe       |
| Web Component | Assign `element.items = snapshot.present` inside `history.subscribe`                                   |

See [Undo / redo history](./api.md#undo--redo-history-createschedulehistory) for the API and code.

## Multi-view (agenda, board, month)

All four adapters render the same `items` and `columns` as `"timetable"` (default), `"agenda"`, `"board"`, or `"month"`. Switching `view` needs no extra import or stylesheet.

| View        | Layout                                           | Empty columns | Main options                                                                           |
| ----------- | ------------------------------------------------ | ------------- | -------------------------------------------------------------------------------------- |
| `timetable` | Elastic time grid                                | Shown         | All timetable options                                                                  |
| `agenda`    | One list, grouped by leaf column, sorted by time | Hidden        | `columns`, `start`, `end`, `nextDayColumn`, `collapsedGroupIds`, `includeEmptyColumns` |
| `board`     | One card column per leaf column                  | Shown         | Same as `agenda`                                                                       |
| `month`     | 7-column calendar, 4–6 weeks                     | Not used      | `monthOptions`, `start`, `end`, month day click                                        |

### Prop, attribute, and event names

| React                 | Vue 3.5+                                         | Svelte 5              | Web Component                                                                      |
| --------------------- | ------------------------------------------------ | --------------------- | ---------------------------------------------------------------------------------- |
| `view`                | `view`                                           | `view`                | `view` attribute / property                                                        |
| `includeEmptyColumns` | `includeEmptyColumns` (`:include-empty-columns`) | `includeEmptyColumns` | `include-empty-columns` attribute / `includeEmptyColumns` property                 |
| `monthOptions`        | `monthOptions` (`:month-options`)                | `monthOptions`        | `monthOptions` property                                                            |
| `onMonthDayClick`     | `@month-day-click`                               | `onMonthDayClick`     | `et-month-day-click` `CustomEvent` (`detail: { day, info }`), or `onMonthDayClick` |
| `onItemClick`         | `@item-click`                                    | `onItemClick`         | `et-item-click`, or `onItemClick`                                                  |
| `onItemDoubleClick`   | `@item-double-click`                             | `onItemDoubleClick`   | `et-item-double-click`, or `onItemDoubleClick`                                     |

The `include-empty-columns` attribute is on when present; set it to `"false"` to turn it off. An unknown `view` attribute value falls back to the timetable.

### `monthOptions`

| Field             | Default                  | Description                                                                                   |
| ----------------- | ------------------------ | --------------------------------------------------------------------------------------------- |
| `year`, `month`   | Inferred                 | `month` is 1–12. Inferred from `today`, ISO column ids, ISO item dates, then the current date |
| `weekStartsOn`    | `0`                      | `0` = Sunday, `1` = Monday                                                                    |
| `today`           | none                     | `YYYY-MM-DD` to highlight; it is not detected automatically                                   |
| `maxVisibleItems` | `3`                      | Items per day before the `+N more` button; `0` shows all                                      |
| `weekdayLabels`   | `messages.monthWeekdays` | Seven labels, ordered Sunday first regardless of `weekStartsOn`                               |
| `getItemDate`     | `item.column`            | Returns the item's `YYYY-MM-DD` date                                                          |

Items without a date inside the visible grid are not shown in month view. `+N more` expands that day in place.

### Behavior shared by all adapters

- **Interaction:** an item click or double-click handler turns items into focusable buttons; `Enter` and `Space` call the click handler. The placement argument is synthetic (`row`, `columnIndex`, and `line` are `0`), so use `column` and `carriedOver`. In month view, `column` holds the day's ISO date.
- **Day numbers:** they are buttons only when a month day click handler (or `et-month-day-click` listener) is set.
- **Display options:** `selectedIds` highlighting, `groupId` linked highlight, `itemClassName`, `getItemText`, `timeAdapter`, and `messages` (`emptyState`, `carriedOverLabel`, `moreItemsLabel`, `monthWeekdays`) apply.
- **Overnight items:** with `nextDayColumn`, agenda and board also list the carried-over part in the next column, with a badge.
- **Collapsed groups:** agenda and board follow `collapsedGroupIds`. Vue, Svelte, and the Web Component also honor `defaultCollapsedGroupIds`; React reads only the controlled `collapsedGroupIds` in these views.
- **Timetable only:** drag, resize, range selection, selection changes, custom renderers (`render*`, slots, snippets), pinned-top items, background ranges, virtualization, `responsive`, and the imperative scroll and focus methods.

### React

```tsx
import "@blueheartsworkshop/elastic-timetable-react/styles.css";
import {
  ElasticTimetable,
  type MonthViewOptions,
  type TimetableItem,
  type TimetableView,
} from "@blueheartsworkshop/elastic-timetable-react";
import { useState } from "react";

interface Booking extends TimetableItem {
  readonly title: string;
  readonly date: string;
}

const views: TimetableView[] = ["timetable", "agenda", "board", "month"];
const columns = [
  { id: "a", label: "Studio A" },
  { id: "b", label: "Studio B" },
];
const items: Booking[] = [
  { id: "1", column: "a", date: "2026-12-10", start: "09:00", end: "09:40", title: "Kim · Portrait", groupId: "vip" },
  { id: "2", column: "b", date: "2026-12-10", start: "09:30", end: "10:10", title: "Park · Family", groupId: "vip" },
  { id: "3", column: "a", date: "2026-12-18", start: "10:00", end: "10:30", title: "Choi · Fitting" },
];
const monthOptions: MonthViewOptions<Booking> = {
  year: 2026,
  month: 12,
  today: "2026-12-10",
  getItemDate: (item) => item.date,
};

export default function Schedule() {
  const [view, setView] = useState<TimetableView>("agenda");
  const [note, setNote] = useState("");

  return (
    <>
      {views.map((v) => (
        <button key={v} type="button" aria-pressed={v === view} onClick={() => setView(v)}>
          {v}
        </button>
      ))}
      <output>{note}</output>
      <ElasticTimetable
        view={view}
        items={items}
        columns={columns}
        start="09:00"
        end="18:00"
        step={30}
        monthOptions={monthOptions}
        onItemClick={(item) => setNote(item.title)}
        onMonthDayClick={(day) => setNote(`${day.date}: ${day.entries.length}`)}
      />
    </>
  );
}
```

### Vue

```vue
<script setup lang="ts">
import "@blueheartsworkshop/elastic-timetable-vue/styles.css";
import {
  ElasticTimetable,
  type MonthGridDay,
  type MonthViewOptions,
  type TimetableItem,
  type TimetableView,
} from "@blueheartsworkshop/elastic-timetable-vue";
import { ref } from "vue";

interface Booking extends TimetableItem {
  readonly title: string;
  readonly date: string;
}

const views: TimetableView[] = ["timetable", "agenda", "board", "month"];
const columns = [
  { id: "a", label: "Studio A" },
  { id: "b", label: "Studio B" },
];
const items: Booking[] = [
  { id: "1", column: "a", date: "2026-12-10", start: "09:00", end: "09:40", title: "Kim · Portrait", groupId: "vip" },
  { id: "2", column: "b", date: "2026-12-10", start: "09:30", end: "10:10", title: "Park · Family", groupId: "vip" },
  { id: "3", column: "a", date: "2026-12-18", start: "10:00", end: "10:30", title: "Choi · Fitting" },
];
const monthOptions: MonthViewOptions = {
  year: 2026,
  month: 12,
  today: "2026-12-10",
  getItemDate: (item) => (item as Booking).date,
};

const view = ref<TimetableView>("agenda");
const note = ref("");
const onItemClick = (item: TimetableItem) => (note.value = (item as Booking).title);
const onDayClick = (day: MonthGridDay) => (note.value = `${day.date}: ${day.entries.length}`);
</script>

<template>
  <button v-for="v in views" :key="v" type="button" :aria-pressed="v === view" @click="view = v">
    {{ v }}
  </button>
  <output>{{ note }}</output>
  <ElasticTimetable
    :view="view"
    :items="items"
    :columns="columns"
    start="09:00"
    end="18:00"
    :step="30"
    :month-options="monthOptions"
    @item-click="onItemClick"
    @month-day-click="onDayClick"
  />
</template>
```

### Svelte

```svelte
<script lang="ts">
  import "@blueheartsworkshop/elastic-timetable-svelte/styles.css";
  import {
    ElasticTimetable,
    type MonthViewOptions,
    type TimetableItem,
    type TimetableView,
  } from "@blueheartsworkshop/elastic-timetable-svelte";

  interface Booking extends TimetableItem {
    readonly title: string;
    readonly date: string;
  }

  const views: TimetableView[] = ["timetable", "agenda", "board", "month"];
  const columns = [
    { id: "a", label: "Studio A" },
    { id: "b", label: "Studio B" },
  ];
  const items: Booking[] = [
    { id: "1", column: "a", date: "2026-12-10", start: "09:00", end: "09:40", title: "Kim · Portrait", groupId: "vip" },
    { id: "2", column: "b", date: "2026-12-10", start: "09:30", end: "10:10", title: "Park · Family", groupId: "vip" },
    { id: "3", column: "a", date: "2026-12-18", start: "10:00", end: "10:30", title: "Choi · Fitting" },
  ];
  const monthOptions: MonthViewOptions<Booking> = {
    year: 2026,
    month: 12,
    today: "2026-12-10",
    getItemDate: (item) => item.date,
  };

  let view = $state<TimetableView>("agenda");
  let note = $state("");
</script>

{#each views as v (v)}
  <button type="button" aria-pressed={v === view} onclick={() => (view = v)}>{v}</button>
{/each}
<output>{note}</output>
<ElasticTimetable
  {view}
  {items}
  {columns}
  start="09:00"
  end="18:00"
  step={30}
  {monthOptions}
  onItemClick={(item) => (note = (item as Booking).title)}
  onMonthDayClick={(day) => (note = `${day.date}: ${day.entries.length}`)}
/>
```

### Web Component

```html
<div id="views">
  <button type="button" data-view="timetable">timetable</button>
  <button type="button" data-view="agenda">agenda</button>
  <button type="button" data-view="board">board</button>
  <button type="button" data-view="month">month</button>
</div>
<output id="note"></output>
<elastic-timetable view="agenda" start="09:00" end="18:00" step="30"></elastic-timetable>
```

```ts
import "@blueheartsworkshop/elastic-timetable-wc/styles.css";
import {
  defineElasticTimetableElement,
  type ElasticTimetableElement,
  type TimetableItem,
} from "@blueheartsworkshop/elastic-timetable-wc";

interface Booking extends TimetableItem {
  readonly title: string;
  readonly date: string;
}

defineElasticTimetableElement();

const table = document.querySelector<ElasticTimetableElement>("elastic-timetable")!;
const note = document.querySelector<HTMLOutputElement>("#note")!;
const items: Booking[] = [
  { id: "1", column: "a", date: "2026-12-10", start: "09:00", end: "09:40", title: "Kim · Portrait", groupId: "vip" },
  { id: "2", column: "b", date: "2026-12-10", start: "09:30", end: "10:10", title: "Park · Family", groupId: "vip" },
  { id: "3", column: "a", date: "2026-12-18", start: "10:00", end: "10:30", title: "Choi · Fitting" },
];

table.columns = [
  { id: "a", label: "Studio A" },
  { id: "b", label: "Studio B" },
];
table.items = items;
table.monthOptions = {
  year: 2026,
  month: 12,
  today: "2026-12-10",
  getItemDate: (item) => (item as Booking).date,
};

table.addEventListener("et-item-click", (event) => {
  note.textContent = (event.detail.item as Booking).title;
});
table.addEventListener("et-month-day-click", (event) => {
  const { day } = event.detail;
  note.textContent = `${day.date}: ${day.entries.length}`;
});

document.querySelector("#views")!.addEventListener("click", (event) => {
  const view = (event.target as HTMLElement).dataset.view;
  if (view) table.setAttribute("view", view);
});
```

The Web Component renders each view into an inner element, so classes on `<elastic-timetable>` are not copied to the view root. Theme classes still work on the host; see [Multi-view theming](./theming.md#multi-view-theming).

## Vue 3.5+

### Install

```bash
npm install @blueheartsworkshop/elastic-timetable-vue
```

### Styles and themes

```ts
import "@blueheartsworkshop/elastic-timetable-vue/styles.css";
// Optional standalone Astryx presets (no Astryx dependency required):
import "@blueheartsworkshop/elastic-timetable-vue/themes/astryx-neutral.css";
import "@blueheartsworkshop/elastic-timetable-vue/themes/astryx-matcha.css";
import "@blueheartsworkshop/elastic-timetable-vue/themes/astryx-y2k.css";
```

### Interactive example

```vue
<script setup lang="ts">
import {
  type CellInfo,
  ElasticTimetable,
  type ElasticTimetableHandle,
  type ExternalDropEvent,
  formatMinutes,
  type ItemChangeEvent,
  type RangeSelectEvent,
  type TimetableItem,
  toMinutes,
} from "@blueheartsworkshop/elastic-timetable-vue";
import { ref, useTemplateRef } from "vue";

interface Booking extends TimetableItem {
  readonly title: string;
}

const columns = [
  { id: "a", label: "Studio A" },
  { id: "b", label: "Studio B" },
];
const items = ref<Booking[]>([
  { id: "1", column: "a", start: "09:00", end: "09:30", title: "Kim · Fitting", order: 1 },
  { id: "2", column: "a", start: "09:00", end: "09:10", title: "Park · Setup", order: 2 },
]);
const tableRef = useTemplateRef<ElasticTimetableHandle>("table");

const isCellDisabled = (cell: CellInfo) => cell.start < 12 * 60 + 30 && cell.end > 12 * 60;
const canDropItem = (e: ItemChangeEvent<TimetableItem>) =>
  e.start < 12 * 60 + 30 && e.end > 12 * 60 ? "Lunch break" : true;

function onMove(event: ItemChangeEvent<TimetableItem>) {
  items.value = items.value.map((it) =>
    it.id === event.item.id ? { ...it, column: event.column, start: event.start, end: event.end } : it,
  );
}

function onResize(event: ItemChangeEvent<TimetableItem>) {
  items.value = items.value.map((it) =>
    it.id === event.item.id ? { ...it, start: event.start, end: event.end } : it,
  );
}

function onRangeSelect(event: RangeSelectEvent) {
  items.value = [
    ...items.value,
    { id: crypto.randomUUID(), column: event.column, start: event.start, end: event.end, title: "New booking" },
  ];
}

function onExternalDrop(event: ExternalDropEvent) {
  const title = event.dataTransfer.getData("text/plain") || "Walk-in";
  items.value = [
    ...items.value,
    { id: crypto.randomUUID(), column: event.column, start: event.start, end: event.end, title },
  ];
}
</script>

<template>
  <button type="button" @click="tableRef?.scrollToNow({ block: 'center', behavior: 'smooth' })">
    Scroll to now
  </button>

  <ElasticTimetable
    ref="table"
    :items="items"
    :columns="columns"
    start="09:00"
    end="18:00"
    :step="10"
    now="11:23"
    resize-edges="both"
    :is-cell-disabled="isCellDisabled"
    :can-drop-item="canDropItem"
    @item-move="onMove"
    @item-resize="onResize"
    @range-select="onRangeSelect"
    @external-drop="onExternalDrop"
  >
    <template #item="{ item }">
      <span>{{ formatMinutes(toMinutes(item.start)) }} {{ (item as Booking).title }}</span>
    </template>
    <template #time="{ row }">
      <strong>{{ formatMinutes(row.start) }}</strong>
    </template>
    <template #column-header="{ cell }">
      <span>{{ cell.label }}</span>
    </template>
  </ElasticTimetable>
</template>
```

> **Note:** Event listeners such as `@item-move` are automatically mapped to callback props (`onItemMove`) in Vue 3, so omitting `@item-move` keeps moving disabled and omitting all interactive listeners keeps `role="table"`.

## Svelte 5 (Runes & Snippets)

### Install

```bash
npm install @blueheartsworkshop/elastic-timetable-svelte
```

The distributed `dist/ElasticTimetable.svelte` file ships with pure JavaScript inside `<script>`, so consuming apps do **not** need a TypeScript preprocessor.

### Styles and themes

```ts
import "@blueheartsworkshop/elastic-timetable-svelte/styles.css";
// Optional standalone Astryx presets:
import "@blueheartsworkshop/elastic-timetable-svelte/themes/astryx-neutral.css";
import "@blueheartsworkshop/elastic-timetable-svelte/themes/astryx-matcha.css";
import "@blueheartsworkshop/elastic-timetable-svelte/themes/astryx-y2k.css";
```

### Interactive example

```svelte
<script lang="ts">
  import {
    type CellInfo,
    ElasticTimetable,
    type ElasticTimetableHandle,
    type ExternalDropEvent,
    formatMinutes,
    type ItemChangeEvent,
    type RangeSelectEvent,
    type TimetableItem,
    toMinutes,
  } from "@blueheartsworkshop/elastic-timetable-svelte";

  interface Booking extends TimetableItem {
    readonly title: string;
  }

  const columns = [
    { id: "a", label: "Studio A" },
    { id: "b", label: "Studio B" },
  ];
  let items = $state.raw<Booking[]>([
    { id: "1", column: "a", start: "09:00", end: "09:30", title: "Kim · Fitting", order: 1 },
    { id: "2", column: "a", start: "09:00", end: "09:10", title: "Park · Setup", order: 2 },
  ]);
  let tableRef = $state.raw<ElasticTimetableHandle | undefined>(undefined);

  const isCellDisabled = (cell: CellInfo) => cell.start < 12 * 60 + 30 && cell.end > 12 * 60;
  const canDropItem = (e: ItemChangeEvent<TimetableItem>) =>
    e.start < 12 * 60 + 30 && e.end > 12 * 60 ? "Lunch break" : true;

  function onItemMove(event: ItemChangeEvent<TimetableItem>) {
    items = items.map((it) =>
      it.id === event.item.id ? { ...it, column: event.column, start: event.start, end: event.end } : it,
    );
  }

  function onItemResize(event: ItemChangeEvent<TimetableItem>) {
    items = items.map((it) =>
      it.id === event.item.id ? { ...it, start: event.start, end: event.end } : it,
    );
  }

  function onRangeSelect(event: RangeSelectEvent) {
    items = [
      ...items,
      { id: crypto.randomUUID(), column: event.column, start: event.start, end: event.end, title: "New booking" },
    ];
  }

  function onExternalDrop(event: ExternalDropEvent) {
    const title = event.dataTransfer.getData("text/plain") || "Walk-in";
    items = [
      ...items,
      { id: crypto.randomUUID(), column: event.column, start: event.start, end: event.end, title },
    ];
  }
</script>

<button type="button" onclick={() => tableRef?.scrollToNow({ block: "center", behavior: "smooth" })}>
  Scroll to now
</button>

<ElasticTimetable
  bind:this={tableRef}
  {items}
  {columns}
  start="09:00"
  end="18:00"
  step={10}
  now="11:23"
  resizeEdges="both"
  {isCellDisabled}
  {canDropItem}
  {onItemMove}
  {onItemResize}
  {onRangeSelect}
  {onExternalDrop}
>
  {#snippet item({ item: it })}
    <span>{formatMinutes(toMinutes(it.start))} {(it as Booking).title}</span>
  {/snippet}
  {#snippet time(row)}
    <strong>{formatMinutes(row.start)}</strong>
  {/snippet}
  {#snippet columnHeader(cell)}
    <span>{cell.label}</span>
  {/snippet}
</ElasticTimetable>
```

> **Tip:** Prefer `$state.raw` for large `items` arrays in Svelte 5 to avoid deep proxy overhead during layout computation and virtualization.

## Web Component

`@blueheartsworkshop/elastic-timetable-wc` provides the `<elastic-timetable>` custom element. It has no third-party runtime dependencies and re-exports core types and utilities. It renders into the Light DOM, so `--et-*` CSS variables, Astryx themes, and `hidden="until-found"` find in page apply as usual, and it is compatible with `axe-core`.

### Install

```bash
npm install @blueheartsworkshop/elastic-timetable-wc
```

### Styles and themes

```ts
import "@blueheartsworkshop/elastic-timetable-wc/styles.css";
// Optional standalone Astryx presets:
import "@blueheartsworkshop/elastic-timetable-wc/themes/astryx-neutral.css";
import "@blueheartsworkshop/elastic-timetable-wc/themes/astryx-matcha.css";
import "@blueheartsworkshop/elastic-timetable-wc/themes/astryx-y2k.css";
```

### Register the element

Call `defineElasticTimetableElement(tagName = "elastic-timetable")` to register it. It is safe to call during SSR or in Node, and returns `false` when the element is already registered.

### Interactive example

```html
<button type="button" id="scroll-now">Scroll to now</button>
<elastic-timetable start="09:00" end="18:00" step="10" now="11:23" now-indicator="line" resizable-columns></elastic-timetable>
```

```ts
import {
  applyItemChange,
  defineElasticTimetableElement,
  type ElasticTimetableElement,
  type ItemChangeEvent,
  type TimetableItem,
} from "@blueheartsworkshop/elastic-timetable-wc";
import "@blueheartsworkshop/elastic-timetable-wc/styles.css";

defineElasticTimetableElement();

interface Booking extends TimetableItem {
  readonly title: string;
}

const table = document.querySelector<ElasticTimetableElement>("elastic-timetable")!;
let items: Booking[] = [
  { id: "1", column: "a", start: "09:00", end: "09:30", title: "Kim · Fitting", order: 1 },
  { id: "2", column: "a", start: "09:00", end: "09:10", title: "Park · Setup", order: 2 },
];

// JS properties
table.columns = [
  { id: "a", label: "Studio A" },
  { id: "b", label: "Studio B" },
];
table.items = items;
table.resizeEdges = "both";
table.canDropItem = (e) => (e.start < 12 * 60 + 30 && e.end > 12 * 60 ? "Lunch break" : true);

// Renderers return string | Node | null
table.renderItem = ({ item }) => (item as Booking).title;

// CustomEvent: adding a listener enables that editing feature
const apply = (event: Event) => {
  const change = (event as CustomEvent<ItemChangeEvent<Booking>>).detail;
  items = applyItemChange(items, change);
  table.items = items;
};
table.addEventListener("et-item-move", apply);
table.addEventListener("et-item-resize", apply);

// Methods
document.querySelector("#scroll-now")!.addEventListener("click", () => {
  table.scrollToNow({ block: "center", behavior: "smooth" });
});
```

The table is controlled and never mutates `items`; assign a new array to `table.items`. You can use callback properties such as `table.onItemMove` instead of events. Strings returned by renderers are inserted as `textContent`, so they are never parsed as HTML.

See the [Web Component API](./api.md#web-component) for attributes, properties, and events.

## SSR integration guide

When server-rendering `@blueheartsworkshop/elastic-timetable` adapters, the stylesheet is safe to import on the first paint because it is plain CSS with no runtime. However, hydration directives are needed to avoid flash of unstyled content (FOUC) and to ensure client-side interactivity works immediately.

### Next.js App Router (`app/` directory)

Mark interactive timetable components with `"use client"` so pointer/keyboard handlers and React state run in the browser while Next.js still pre-renders the initial HTML on the server:

```tsx
"use client";

import { useState } from "react";
import "@blueheartsworkshop/elastic-timetable-react/styles.css";
import { ElasticTimetable } from "@blueheartsworkshop/elastic-timetable-react";

export default function Schedule() {
  const [collapsedGroupIds, setCollapsedGroupIds] = useState<string[]>([]);

  return (
    <ElasticTimetable
      items={items}
      columns={columns}
      start="09:00"
      end="18:00"
      step={10}
      collapsedGroupIds={collapsedGroupIds}
      onCollapsedGroupIdsChange={setCollapsedGroupIds}
    />
  );
}
```

Import the stylesheet in `app/layout.tsx` or the client component so CSS is bundled into the initial document. Because `--et-color-scheme` defaults to `light dark` (following OS preferences), set it explicitly on `:root` if your app manages light/dark themes manually.

### Nuxt 3

```vue
<script setup lang="ts">
import { ref } from "vue";
import "@blueheartsworkshop/elastic-timetable-vue/styles.css";
import { ElasticTimetable } from "@blueheartsworkshop/elastic-timetable-vue";

const collapsedGroupIds = ref<string[]>([]);
</script>

<template>
  <ElasticTimetable
    :items="items"
    :columns="columns"
    start="09:00"
    end="18:00"
    :step="10"
    :collapsed-group-ids="collapsedGroupIds"
    :on-collapsed-group-ids-change="(ids) => (collapsedGroupIds = ids)"
    responsive="snap"
  />
</template>
```

Nuxt renders the initial grid HTML on the server and automatically injects the imported stylesheet into `<head>`, preventing FOUC on first paint.

### SvelteKit

```svelte
<script lang="ts">
import "@blueheartsworkshop/elastic-timetable-svelte/styles.css";
import { ElasticTimetable } from "@blueheartsworkshop/elastic-timetable-svelte";

let collapsedGroupIds = $state<string[]>([]);
</script>

<ElasticTimetable
  {items}
  {columns}
  start="09:00"
  end="18:00"
  step={10}
  {collapsedGroupIds}
  onCollapsedGroupIdsChange={(ids) => {
    collapsedGroupIds = ids;
  }}
  responsive="snap"
/>
```

SvelteKit pre-renders the Svelte 5 component on the server and injects the stylesheet automatically. Pass `responsive="snap"` or `responsive="compact"` for mobile viewports.

### Astro

For an adapter component, add `client:load` in an `.astro` file so the timetable hydrates in the browser:

```astro
---
import "@blueheartsworkshop/elastic-timetable-react/styles.css";
import { ElasticTimetable } from "@blueheartsworkshop/elastic-timetable-react";
import { items, columns } from "../data/schedule";
---

<ElasticTimetable
  client:load
  {items}
  {columns}
  start="09:00"
  end="18:00"
  step={10}
/>
```

Or use the Web Component in `.astro`; load its stylesheet and register the element in a client script when interaction is needed:

```astro
---
import "@blueheartsworkshop/elastic-timetable-wc/styles.css";
---

<elastic-timetable start="09:00" end="18:00" step="10"></elastic-timetable>
<script>
  import { defineElasticTimetableElement } from "@blueheartsworkshop/elastic-timetable-wc";
  defineElasticTimetableElement();
</script>
```

### Web Component (`<elastic-timetable>`)

`defineElasticTimetableElement()` is SSR-safe (a no-op when `customElements` is unavailable) and renders into the Light DOM once upgraded in the browser, so `--et-*` CSS variables, `hidden="until-found"` find-in-page, and `axe-core` accessibility checks work without Shadow DOM barriers.

## Declarative YAML spec

Define views, time axes, nested columns, items, and month-view options once in YAML and pass the validated output of `resolveTimetableFromSpec` to any adapter. Core has zero runtime dependencies and bundles no YAML parser — use any parser such as `yaml` or `js-yaml`. See [Declarative YAML Spec](./yaml-spec.md) for the full schema, JSON Schema autocomplete, and `TimetableSpecError` issue codes.

```ts
import { resolveTimetableFromSpec } from "@blueheartsworkshop/elastic-timetable/spec";
import { parse } from "yaml";

const resolved = resolveTimetableFromSpec(parse(yamlText));
```

### React 19

```tsx
import { ElasticTimetable } from "@blueheartsworkshop/elastic-timetable-react";
import "@blueheartsworkshop/elastic-timetable-react/styles.css";

export function ScheduleFromYaml() {
  return (
    <ElasticTimetable
      view={resolved.view}
      columns={resolved.columns}
      items={resolved.items}
      start={resolved.timeAxis.start}
      end={resolved.timeAxis.end}
      step={resolved.timeAxis.step}
      monthOptions={resolved.monthOptions}
    />
  );
}
```

### Vue 3.5+

```vue
<script setup lang="ts">
import { ElasticTimetable } from "@blueheartsworkshop/elastic-timetable-vue";
import "@blueheartsworkshop/elastic-timetable-vue/styles.css";
</script>

<template>
  <ElasticTimetable
    :view="resolved.view"
    :columns="resolved.columns"
    :items="resolved.items"
    :start="resolved.timeAxis.start"
    :end="resolved.timeAxis.end"
    :step="resolved.timeAxis.step"
    :month-options="resolved.monthOptions"
  />
</template>
```

### Svelte 5

```svelte
<script lang="ts">
  import { ElasticTimetable } from "@blueheartsworkshop/elastic-timetable-svelte";
  import "@blueheartsworkshop/elastic-timetable-svelte/styles.css";
</script>

<ElasticTimetable
  view={resolved.view}
  columns={resolved.columns}
  items={resolved.items}
  start={resolved.timeAxis.start}
  end={resolved.timeAxis.end}
  step={resolved.timeAxis.step}
  monthOptions={resolved.monthOptions}
/>
```

### Web Component

```ts
import { defineElasticTimetableElement } from "@blueheartsworkshop/elastic-timetable-wc";
import "@blueheartsworkshop/elastic-timetable-wc/styles.css";

defineElasticTimetableElement();

const el = document.createElement("elastic-timetable");
el.view = resolved.view;
el.columns = resolved.columns;
el.items = resolved.items;
el.start = resolved.timeAxis.start;
el.end = resolved.timeAxis.end;
el.step = resolved.timeAxis.step;
el.monthOptions = resolved.monthOptions;
document.body.append(el);
```

## Shared architecture (`@blueheartsworkshop/elastic-timetable/dom`)

If you are building a custom adapter instead of using the [Web Component](#web-component) (e.g., Solid, Preact, Angular, or vanilla TypeScript), import the framework-agnostic DOM controllers directly:

```ts
import {
  createItemEditController,
  createRangeSelectController,
  createVirtualWindowController,
  observeStickyHeaders,
  resolveExternalDrag,
  scrollToColumn,
  scrollToRow,
} from "@blueheartsworkshop/elastic-timetable/dom";
```

## Multi-selection & batch drag parity

All three official adapters support controlled multi-selection (`selectedIds`, `onSelectionChange`) and batch drag moves (`onItemsMove`, `canDropItems`) with identical keyboard shortcuts (`Ctrl/Cmd+A`, `Ctrl/Cmd+Space`, `Shift+Enter`, `Escape`), modifier clicks (`Ctrl/Cmd+Click`, `Shift+Click`, `Ctrl/Cmd+Shift+Click`), empty-cell clear, ARIA attributes (`aria-multiselectable="true"` on `role="grid"`, `aria-pressed` on interactive cards), and CSS classes (`.et-card--selected`, `.et-bar--selected`, `[data-selected]`). Pair `canDropItems` with `findOverlappingItems` and commit moves with `applyItemsMove`.

In Vue 3.5+, bind `:selected-ids="selectedIds"` with `@selection-change` and `@items-move`. In Svelte 5, pass `{selectedIds}`, `{onSelectionChange}`, and `{onItemsMove}`.

See [Component API](./api.md) for detailed behavior of every option, callback, keyboard shortcut, and handle method.
