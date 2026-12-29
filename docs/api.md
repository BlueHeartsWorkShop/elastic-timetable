# React component API

[한국어](./api.ko.md)

Every prop, keyboard and screen-reader behavior, move/resize flow, virtualization option, and direct core usage for `<ElasticTimetable>`. Interactive examples for every feature live in [Storybook](https://blueheartsworkshop.github.io/elastic-timetable/storybook/).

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
    <div className="et-snap-scroller">
      <ElasticTimetable
        items={items}
        columns={columns}
        start="09:00"
        end="18:00"
        step={10}
        mode="start"
        now={new Date()}
        responsive="snap"
        onItemClick={(item) => console.log(item)}
        onCellClick={({ column, start }) => console.log(column, start)}
        renderItem={({ item }) => <strong>{item.title}</strong>}
      />
    </div>
  );
}
```

![Three bookings at 09:00 in Studio A expand the 09:00 row across all rooms (auto-switches in dark mode)](./images/timetable-light.png)

When nesting columns (such as days × rooms), items reference leaf column `id` values.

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

## Props

### Data and time axis

| Prop                  | Type                                                              | Default                            | Description                                                                              |
| --------------------- | ----------------------------------------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------- |
| `items`               | `TimetableItem[]`                                                 | —                                  | `{ id, column, start, end, order? }` plus custom fields                                  |
| `columns`             | `ColumnDef[]`                                                     | —                                  | `{ id, label?, width?, minWidth?, pinned?: ColumnPin, children? }`                       |
| `view`                | `TimetableView` (`"timetable" \| "agenda" \| "board" \| "month"`) | `"timetable"`                      | Selects the presentation.                                                                |
| `includeEmptyColumns` | `boolean`                                                         | `false` in agenda, `true` in board | Includes columns with zero entries in agenda or board.                                   |
| `monthOptions`        | `MonthViewOptions<T>`                                             | `undefined` (uses field defaults)  | Configures the month view.                                                               |
| `onMonthDayClick`     | `(day: MonthGridDay<T>, info: ItemActionInfo) => void`            | `undefined`                        | Makes month day numbers actionable.                                                      |
| `start` / `end`       | `TimeInput`                                                       | —                                  | Visible axis range (`end` exclusive)                                                     |
| `step`                | `number`                                                          | —                                  | Row duration in minutes                                                                  |
| `mode`                | `"start" \| "repeat"`                                             | `"start"`                          | Multi-row item display mode                                                              |
| `minLines`            | `number`                                                          | `1`                                | Minimum stacked lines per row                                                            |
| `maxBarLanes`         | `number`                                                          | `Infinity`                         | Max duration-bar lanes per column in `"start"` mode (`0` hides bars)                     |
| `nextDayColumn`       | `NextDayColumnOption`                                             | Next group, same position          | Function that maps overnight carry-over to a target column. `false` disables carry-over. |
| `now`                 | `TimeInput \| null`                                               | —                                  | Highlights the row containing this time                                                  |
| `nowIndicator`        | `"row" \| "line"`                                                 | `"row"`                            | Highlights row background (`"row"`) or draws proportional line (`"line"`)                |
| `timeAdapter`         | `TimeAdapter`                                                     | `defaultTimeAdapter`               | Parses time inputs and formats built-in time labels and ranges.                          |

For members and recipes, see [Time formatting and `TimeAdapter`](#time-formatting-and-timeadapter).

### Rendering and cell styling

| Prop                        | Type                                                        | Default                      | Description                                                                                |
| --------------------------- | ----------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------ |
| `backgroundRanges`          | `readonly BackgroundRange[]`                                | —                            | Declarative `business` / `break` / `blocked` / `custom` bands                              |
| `collapseEmptyRanges`       | `boolean \| number`                                         | —                            | Collapses empty runs (`true` = 2+ rows) and collapsible bands                              |
| `renderCollapsedRange`      | `(range: CollapsedRangeSummary) => ReactNode`               | `defaultCollapsedRangeLabel` | Custom label content inside `.et-collapsed-toggle` button                                  |
| `onCollapsedRangeToggle`    | `(range: CollapsedRangeSummary, expanded: boolean) => void` | —                            | Fired when expanding a collapsed range summary row                                         |
| `collapsedGroupIds`         | `readonly string[]`                                         | —                            | Controls which column groups are collapsed.                                                |
| `defaultCollapsedGroupIds`  | `readonly string[]`                                         | —                            | Sets the initial collapsed group IDs in uncontrolled mode.                                 |
| `onCollapsedGroupIdsChange` | `(ids: string[]) => void`                                   | —                            | Receives the next list of IDs when a group is toggled.                                     |
| `responsive`                | `"none" \| "snap" \| "compact"`                             | `none`                       | `snap` enables column snapping. `compact` also reduces spacing on small screens.           |
| `activeItemId`              | `string \| null`                                            | —                            | Controlled highlight on all cards and bars of an item (`--active`)                         |
| `renderItem`                | `({ item, placement }) => ReactNode`                        | `item.title` or `item.id`    | Card content renderer                                                                      |
| `itemClassName`             | `(item) => string \| undefined`                             | —                            | Extra class on an item's cards and duration bar                                            |
| `cellClassName`             | `(cell, col) => string \| undefined`                        | —                            | Extra class on a body cell (pairs well with `isCellDisabled`)                              |
| `renderTime`                | `(row) => ReactNode`                                        | `"HH:mm"`                    | Time-axis label renderer                                                                   |
| `renderColumnHeader`        | `(cell, meta: ColumnHeaderMeta) => ReactNode`               | `cell.label` (+ `+N` badge)  | Header renderer; `meta` has `{ barLanes, hiddenBars, itemCount, totalMinutes, occupancy }` |
| `renderColumnFooter`        | `(column: LeafColumn, meta: ColumnHeaderMeta) => ReactNode` | —                            | Sticky summary footer cell renderer per leaf column                                        |
| `columnFooterLabel`         | `string`                                                    | `"Summary"` (sr-only)        | Row header text for `.et-row--footer`                                                      |

> **Note:** In interactive `view="timetable"` tables (`onItemClick`, `onItemMove`, etc.), each card renders as a `<button>`. Do not nest `<button>` or `<a href>` inside `renderItem`; open menus or secondary actions via `onItemClick` and `onItemContextMenu` instead.

### Interaction and editing

| Prop                   | Type                                            | Default | Description                                                          |
| ---------------------- | ----------------------------------------------- | ------- | -------------------------------------------------------------------- |
| `onItemClick`          | `(item, placement, info) => void`               | —       | Makes cards buttons (`info`: `anchor`, `point`, `via`)               |
| `onItemDoubleClick`    | `(item, placement, info) => void`               | —       | Double click on a card (ignores resize handles)                      |
| `onItemContextMenu`    | `(item, placement, info) => void`               | —       | Right click, `ContextMenu` key, or `Shift+F10`                       |
| `onItemHover`          | `(item \| null, placement \| null) => void`     | —       | Pointer hover changes on cards or duration bars (ignores touch)      |
| `onItemMove`           | `(event) => void`                               | —       | Pointer/keyboard move callback (controlled)                          |
| `selectedIds`          | `readonly string[] \| ReadonlySet<string>`      | —       | Controlled selected item ids (`.et-card--selected`, `data-selected`) |
| `onSelectionChange`    | `(ids, event: SelectionChangeEvent<T>) => void` | —       | Enables multi-select & `aria-multiselectable="true"` on grid         |
| `onItemsMove`          | `(event: BatchItemMoveEvent<T>) => void`        | —       | Batch move callback (also moves single items without `onItemMove`)   |
| `canDropItems`         | `(event: BatchItemMoveEvent<T>) => DropResult`  | —       | Batch drop guard (e.g. with `findOverlappingItems`)                  |
| `onItemResize`         | `(event) => void`                               | —       | Resize handle or keyboard resize callback (`ItemChangeEvent`)        |
| `onItemReorder`        | `(event: ItemReorderEvent<T>) => void`          | —       | Same-cell drag or `Alt+ArrowUp/Down` stacking `order` callback       |
| `canReorderItem`       | `(event: ItemReorderEvent<T>) => DropResult`    | —       | Return `false` or a reason string to refuse a reorder position       |
| `resizeEdges`          | `"end" \| "start" \| "both"`                    | `"end"` | Card edge(s) exposing resize handles                                 |
| `canDropItem`          | `(event) => DropResult`                         | —       | Return `false` or a refusal reason string while dragging             |
| `canDragItem`          | `(item, kind) => boolean`                       | —       | Return `false` to lock an item                                       |
| `isCellDisabled`       | `(cell, column) => boolean`                     | —       | Blocks empty-cell clicks and refuses drops/selections                |
| `onRangeSelect`        | `(event: RangeSelectEvent) => void`             | —       | Empty-cell drag or `Shift+Arrow` range selection                     |
| `canSelectRange`       | `(event: RangeSelectEvent) => DropResult`       | —       | Return `false` or a reason string to refuse a range selection        |
| `onExternalDrop`       | `(event: ExternalDropEvent) => void`            | —       | Accepts HTML5 `DragEvent` drops from outside                         |
| `canDropExternal`      | `(event: ExternalDropEvent) => DropResult`      | —       | Return `false` or a reason string during external drag hover         |
| `externalDropDuration` | `number \| ((dt) => number)`                    | `step`  | Preview and drop duration (minutes) for external drags               |
| `onCellClick`          | `(cell) => void`                                | —       | Makes empty cell space a button (`{ column, row, start, end }`)      |
| `onCellDoubleClick`    | `(cell) => void`                                | —       | Double click on an empty cell button (skipped on disabled cells)     |
| `onHeaderClick`        | `(cell, info: HeaderActionInfo) => void`        | —       | Clickable header button with `meta` (keeps `role="table"` alone)     |
| `resizableColumns`     | `boolean`                                       | `false` | Adds trailing resize handles on leaf column headers                  |
| `onColumnResize`       | `(event: ColumnResizeEvent) => void`            | —       | Controlled leaf column width resize callback (`applyColumnResize`)   |
| `onColumnReorder`      | `(event: ColumnReorderEvent) => void`           | —       | Sibling leaf column drag / `Alt+ArrowLeft/Right` reorder callback    |
| `canReorderColumn`     | `(event: ColumnReorderEvent) => DropResult`     | —       | Return `false` or a reason string to refuse a column reorder         |
| `ref`                  | `Ref<ElasticTimetableHandle>`                   | —       | `focusItem`, `scrollToTime`, `scrollToNow`, `scrollToColumn`         |

### Virtualization and accessibility

| Prop                  | Type                         | Default                    | Description                                                                                      |
| --------------------- | ---------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------ |
| `virtualize`          | `"auto" \| boolean`          | `"auto"`                   | Render only rows and columns near the viewport                                                   |
| `virtualizeThreshold` | `number`                     | `1500`                     | Body cell count at which `"auto"` enables virtualization                                         |
| `findInPage`          | `boolean`                    | `true`                     | Keep `Ctrl+F` working for unrendered rows and columns                                            |
| `getItemText`         | `(item) => string`           | `item.title` or `item.id`  | Searchable text used for off-screen find in page                                                 |
| `messages`            | `Partial<TimetableMessages>` | `enMessages`               | Built-in or partial i18n message bundle (`enMessages`, `koMessages`, `jaMessages`, `arMessages`) |
| `getDragMessage`      | `(message) => string`        | `messages.dragMessage`     | Screen-reader announcements for keyboard editing                                                 |
| `getCellLabel`        | `(cell, column) => string`   | groups, label, time        | Accessible name for empty-cell buttons                                                           |
| `timeColumnLabel`     | `string`                     | `messages.timeColumnLabel` | Screen-reader label for the top-left corner header                                               |
| `aria-label`          | `string`                     | `messages.tableLabel`      | Accessible name of the table                                                                     |

### Multi-view localization messages

All four keys are available in English (`enMessages`), Korean (`koMessages`), Japanese (`jaMessages`), and Arabic (`arMessages`). Partial overrides merge onto English. See [Arabic and RTL](#arabic-and-rtl) for direction and time formatting.

| `TimetableMessages` key | Type                                                                | English default                                     | Use                                                                                                   |
| ----------------------- | ------------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `emptyState`            | `string`                                                            | `"No scheduled items"`                              | Agenda and board empty state for a view with no groups or a displayed group with no entries.          |
| `carriedOverLabel`      | `string`                                                            | `"Continued"`                                       | Agenda and board badge for a carried-over entry.                                                      |
| `moreItemsLabel`        | `(count: number) => string`                                         | `"+N more"`                                         | Month overflow button text. The argument is the number of currently hidden entries.                   |
| `monthWeekdays`         | `readonly [string, string, string, string, string, string, string]` | `["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]` | Month weekday headers indexed Sunday through Saturday. `monthOptions.weekdayLabels` takes precedence. |

## Multi-view (agenda, board, month)

`view` selects the presentation. All four values use the same item shape. `start`, `end`, and `step` remain required React props. The three alternate views use `start` and `end` for time normalization and have no step-based rows.

| View          | Rendering                                                                                                                                                                                                                   |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `"timetable"` | Default elastic time grid with the standard timetable rendering, editing, and keyboard navigation rules.                                                                                                                    |
| `"agenda"`    | Vertical lists grouped by column via [`computeAgenda`](#computeagenda-api). Each header shows the column label and entry count. Empty columns are omitted by default.                                                       |
| `"board"`     | The same groups, order, and entry counts in side-by-side columns that wrap as space requires. Empty columns are shown by default.                                                                                           |
| `"month"`     | Calendar with seven day columns and four to six weeks via [`computeMonthGrid`](#computemonthgrid-api). Dates outside the target month fill the first and last weeks. Each visible entry shows its time range and item text. |

Agenda and board honor `nextDayColumn` and `collapsedGroupIds`. A carried-over entry is counted in the column where it appears and has a `messages.carriedOverLabel` badge. `messages.emptyState` appears once if there are no groups, or inside each empty group that is shown. In month view, the date resolver determines the day cell and overnight entries stay on that date.

React's alternate views use `getItemText` (a string `item.title` if present, otherwise `item.id`), `itemClassName`, `selectedIds` for styling, and `groupId` for linked hover and focus. They support `onItemClick` and `onItemDoubleClick`. These callbacks receive a synthetic `CardPlacement` with the rendered column ID (the ISO date in month view), the entry's carry-over flag (`false` in month view), and placeholder grid coordinates (`columnIndex: 0`, `row: 0`, `rowSpan: 1`, `line: 0`). Use `info.anchor` to position a popover. The timetable's `renderItem` and grid editing hooks apply to `"timetable"`. See the [multi-view rendering rules](./behavior.md#multi-view-rendering-v22v26) for markup and keyboard behavior.

### `MonthViewOptions<T>`

All fields are optional and readonly. `T` extends `TimetableItem` and defaults to `TimetableItem` on the exported type.

| Field             | Type                               | Default                  | Effect                                                                                                                                                                                                                                                            |
| ----------------- | ---------------------------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `year`            | `number`                           | Inferred                 | Target year, validated as an integer from `1` through `9999`. See [inference and date handling](#computemonthgrid-api).                                                                                                                                           |
| `month`           | `number`                           | Inferred                 | Target month, validated as an integer from `1` (January) through `12` (December).                                                                                                                                                                                 |
| `weekStartsOn`    | `0 \| 1`                           | `0`                      | Sunday (`0`) or Monday (`1`) in the first logical column.                                                                                                                                                                                                         |
| `today`           | `string`                           | `undefined`              | ISO date to mark as today by exact match, including a displayed date outside the target month. Omission leaves every cell unmarked.                                                                                                                               |
| `maxVisibleItems` | `number`                           | `3`                      | Initial number of visible entries per date. Use a positive integer for a cutoff or `0` to show all entries. The cutoff applies when the value is greater than zero and less than the entry count. The renderer passes it directly to `slice(0, maxVisibleItems)`. |
| `weekdayLabels`   | `readonly string[]`                | `messages.monthWeekdays` | Supply seven labels indexed Sunday (`0`) through Saturday (`6`), even for a Monday-first week. Missing indices in a supplied array render as empty strings.                                                                                                       |
| `getItemDate`     | `(item: T) => string \| undefined` | `item.column`            | Resolves an ISO date. When supplied, its return value is used directly, including `undefined` for an unmapped item.                                                                                                                                               |

**Date actions and overflow.** With `onMonthDayClick`, the day number is a button in every cell, including empty and outside-month cells. Its callback gets the full `MonthGridDay<T>` with all entries, including hidden entries, plus `ItemActionInfo` for the day-number button. In React this native click reports `via: "pointer"` and viewport coordinates even when a keyboard activates the button. Without the callback, the number is static text. The separate `+N more` button uses `messages.moreItemsLabel(N)` for the hidden count and expands that date inline. It works with or without `onMonthDayClick` and disappears once all entries are visible. The date-number callback and the built-in expansion are independent.

In this example, December 10 initially shows one item. The overflow button reveals the second item. Activating the day number logs the date, the full count, and the button element.

```tsx
import { ElasticTimetable } from "@blueheartsworkshop/elastic-timetable-react";
import "@blueheartsworkshop/elastic-timetable-react/styles.css";

const items = [
  { id: "1", column: "2026-12-10", start: "09:00", end: "10:00", title: "Studio setup" },
  { id: "2", column: "2026-12-10", start: "10:00", end: "11:00", title: "Portrait session" },
];

export default function BookingCalendar() {
  return (
    <ElasticTimetable
      view="month"
      items={items}
      columns={[]}
      start="00:00"
      end="24:00"
      step={60}
      monthOptions={{ year: 2026, month: 12, weekStartsOn: 1, today: "2026-12-10", maxVisibleItems: 1 }}
      onMonthDayClick={(day, info) => console.log(day.date, day.entries.length, info.anchor)}
    />
  );
}
```

## Keyboard and screen readers

In `view="timetable"`, without click or edit handlers the table renders as `role="table"`. Passing `onItemClick`, `onItemMove`, `onCellClick`, or other handlers upgrades it to a single Tab-stop `role="grid"` (roving tabindex).

### Keyboard shortcuts

| Key                                    | Navigation mode                              | Keyboard move / resize mode                |
| -------------------------------------- | -------------------------------------------- | ------------------------------------------ |
| `ArrowUp` / `ArrowDown`                | Move across targets and rows                 | Shift target row up or down                |
| `ArrowLeft` / `ArrowRight`             | Move between columns (mirrors in RTL)        | Shift target column (mirrors in RTL)       |
| `Page Up` / `Page Down`                | Jump 10 rows                                 | Jump target 10 rows                        |
| `Home` / `End`                         | First / last column in the row               | —                                          |
| `Ctrl` / `Cmd` + `Home` / `End`        | Table corners                                | —                                          |
| `Space`                                | Activate or pick up item to move             | Drop item at target                        |
| `Enter`                                | Activate item or cell                        | Drop item (clicks if `onItemClick` is set) |
| `Shift+Space`                          | Start end-edge resize                        | —                                          |
| `Alt+Shift+Space`                      | Start start-edge resize (`"start"`/`"both"`) | —                                          |
| `Alt+ArrowUp` / `ArrowDown`            | Reorder card inside same cell                | —                                          |
| `Alt+ArrowLeft` / `ArrowRight`         | Reorder leaf column header (mirrors in RTL)  | —                                          |
| `ArrowLeft` / `ArrowRight` (on handle) | Resize column width (`Shift` for 48px step)  | —                                          |
| `Shift+ArrowUp` / `ArrowDown`          | Extend range selection on empty cells        | —                                          |
| `Ctrl`/`Cmd`+`A`                       | Select all items (`onSelectionChange`)       | —                                          |
| `Ctrl`/`Cmd`+`Space`                   | Toggle selection on focused card             | —                                          |
| `Shift+Enter`                          | Select visual range to focused card          | —                                          |
| `Escape`                               | Clear selection (when idle)                  | Cancel move, resize, or range selection    |
| `ContextMenu` / `Shift+F10`            | Call `onItemContextMenu`                     | —                                          |

### ARIA and RTL details

- Empty-cell buttons are named from group labels, column label, and start time (e.g. `"Mon, Room A, 09:00"`, customizable via `getCellLabel`).
- Each card starts with its time range for screen readers, and stacked cards inside a body or pinned-top cell are wrapped in `role="list"` / `role="listitem"` with `aria-posinset` and `aria-setsize`.
- Group headers expose `aria-colspan` and `aria-rowspan` so cells stay properly associated even when virtualized.
- The `now` row's time label and body cells carry `aria-current="time"`.
- In virtualized tables, the focused row and column remain rendered and scroll into view automatically.
- Each keyboard edit step, pinned-band move, column resize/reorder, and refusal reason announces through a live region. Pass `messages={koMessages}` / `messages={jaMessages}` / `messages={arMessages}` / `messages={enMessages}` (or a partial `TimetableMessages` override) to localize every built-in label and live-region announcement at once; explicit props such as `aria-label`, `timeColumnLabel`, `pinnedTopLabel`, `columnFooterLabel`, and `getDragMessage` take precedence.
- Inside `dir="rtl"`, arrow keys, layout direction, and virtualization offsets mirror automatically.

## Moving and resizing items

Pass `onItemMove` to drag cards across rows and columns, and `onItemResize` for pointer/keyboard resizing (`resizeEdges` defaults to `"end"`; pass `"start"` or `"both"` for top-edge handles). The table is strictly controlled: it reports proposed values and never mutates `items`.

![Dragging a card, refusal reason (.et-drop-reason), resizing an edge, and range selection](./images/api-editing-en.gif)

```tsx
const [items, setItems] = useState(initialItems);
const apply = (e: ItemChangeEvent<MyItem>) =>
  setItems((list) =>
    list.map((x) => (x.id === e.item.id ? { ...x, column: e.column, start: e.start, end: e.end } : x)),
  );

<ElasticTimetable
  items={items}
  columns={columns}
  start="09:00"
  end="18:00"
  step={30}
  onItemMove={apply}
  onItemResize={apply}
  onItemReorder={(e) => setItems((list) => applyItemReorder(list, e))}
  canReorderItem={(e) => (e.toIndex === 0 ? "Slot #1 pinned" : true)}
  resizeEdges="both"
  canDropItem={(e) => (e.column === "closed" ? "Closed room" : true)}
  canDragItem={(item) => !item.locked}
  onRangeSelect={(e) => openCreateModal(e)}
  onExternalDrop={(e) => addFromPalette(e)}
/>;
```

### `ItemChangeEvent` fields

| Field                       | Type / description                                                       |
| --------------------------- | ------------------------------------------------------------------------ |
| `kind`                      | `"move"` or `"resize"`                                                   |
| `edge`                      | `"start"` or `"end"` when resizing                                       |
| `item` / `placement`        | Source item and its placement before the change                          |
| `column`                    | Proposed leaf column ID                                                  |
| `start` / `end`             | Minutes since `00:00` (`end < start` means overnight; `1440` is `24:00`) |
| `startOnAxis` / `endOnAxis` | Unwrapped axis minutes for overnight-safe `Date` conversion              |
| `previous`                  | Previous `{ column, start, end }` for rollback                           |
| `via`                       | `"pointer"` or `"keyboard"`                                              |

### Move, resize, and refusal rules

- **Same-cell reordering:** `onItemReorder` emits `ItemReorderEvent<T>` (`item`, `placement`, `column`, `columnIndex`, `row`, `start`, `end`, `fromIndex`, `toIndex`, `orderedIds`, `beforeItemId`, `afterItemId`, `via`) and displays `.et-drop-line` with zero layout shift. Pass `applyItemReorder(items, e)` to assign sequential `order` values (`0, 1, 2, ...`). Dragging outside the cell seamlessly switches to `onItemMove` (or refuses in reorder-only mode). Use `Alt+ArrowUp` / `Alt+ArrowDown` anytime or `Space` + `ArrowUp` / `ArrowDown` when `onItemMove` is unset.
- **Sticky pinned top band & bidirectional drag:** Pass `pinnedTopItems` (or `[]` to keep an empty drop band) to render a sticky row above the timed body rows, labeled by `pinnedTopLabel` (default `"All day"`). Use `onItemMoveToPinnedTop` / `canMoveToPinnedTop` to move timed cards up into the band (or press `ArrowUp` from row 0 during keyboard drag), `onPinnedTopItemSchedule` / `canScheduleFromPinnedTop` to drag pinned items down into timed slots (duration resolved from `item.duration`, `pinnedTopDropDuration`, or `step`), and `onPinnedTopItemMove` / `canMovePinnedTopItem` with `applyPinnedTopMove` to reorder inside a column (`Alt+ArrowUp`/`ArrowDown`) or move across columns. Pinned cards keep `data-pinned-item` isolated from body `data-item` queries, and all leaf columns remain mounted in the pinned row even under horizontal virtualization.
- **Offset preservation:** Moving preserves duration and in-row offset (`09:05` down one 30-minute row lands on `09:35`).
- **Axis bounds and carry-over:** Starts stay inside the axis; moves clipping past the axis with no next-day column are refused (`allowed: false`). Carried-over overnight fragments cannot move and can only resize that day's end edge.
- **Resize handles:** Resizing snaps the moved edge to a row boundary under 24 hours. `.et-resize-handle--start` attaches to the first unclipped card and `.et-resize-handle--end` to the last (`.et-card--resize-both` sets coarse touch targets to 28% per edge).
- **Refusal reasons and disabled cells:** Returning `false` or a string from `canDropItem` marks previews with `.et-drop--refused`, displays the text in `.et-drop-reason`, and passes `message.reason` to `getDragMessage`. `isCellDisabled` blocks clicks, drops, resizes, and range selections on or across disabled cells.
- **Range selection and external drops:** `onRangeSelect` emits `{ column, columnIndex, start, end, via }` from empty-cell drags or `Shift+ArrowUp/Down` + `Enter/Space` (guarded by `canSelectRange`). `onExternalDrop` previews HTML5 drags sized by `externalDropDuration` (default `step`) and emits `{ column, columnIndex, row, start, end, dataTransfer }`.
- **Pointer, touch, RTL, and print:** Presses moving under `4px` stay clicks; releasing outside the body cancels. On touch screens, holding for `0.4s` arms dragging (`.et-card--armed`) and releasing without moving triggers `onItemContextMenu`. Edge dragging auto-scrolls, `dir="rtl"` mirrors navigation/layout, and `@media print` switches to a light palette with static headers.

For server persistence, update optimistically and roll back with `e.previous` on failure.

```tsx
const applyWithRollback = async (e: ItemChangeEvent<MyItem>) => {
  const patch = (next: Pick<ItemChangeEvent<MyItem>, "column" | "start" | "end">) =>
    setItems((list) => list.map((x) => (x.id === e.item.id ? { ...x, ...next } : x)));
  patch({ column: e.column, start: e.start, end: e.end });
  try {
    await saveBooking(e.item.id, { column: e.column, start: e.start, end: e.end });
  } catch {
    patch(e.previous);
  }
};
```

### Imperative scroll and popover anchors (`ref`)

| Method                               | Description                                                                          |
| ------------------------------------ | ------------------------------------------------------------------------------------ |
| `focusItem(id)`                      | Focuses an item card (renders and scrolls even outside the virtual window)           |
| `scrollToTime(time, options?)`       | Scrolls to the row for `time` (`block`: `"start" \| "center" \| "end" \| "nearest"`) |
| `scrollToNow(options?)`              | Scrolls to the `now` row                                                             |
| `scrollToColumn(columnId, options?)` | Horizontally scrolls to a leaf column (logical direction in RTL)                     |

Each helper returns `true` when the target exists. For popovers and context menus, use the third argument `{ anchor, point, via }` passed to `onItemClick` and `onItemContextMenu` (`point` is `null` for keyboard triggers).

```tsx
const table = useRef<ElasticTimetableHandle>(null);

<ElasticTimetable
  ref={table}
  onItemClick={(item, _p, info) => openModal(item, info.anchor, () => table.current?.focusItem(item.id))}
  onItemContextMenu={(item, _p, info) => openMenu(item, info.point ?? info.anchor.getBoundingClientRect())}
/>;

table.current?.scrollToNow({ block: "center" });
table.current?.scrollToTime("14:00", { block: "start", behavior: "smooth" });
table.current?.scrollToColumn("room-b", { inline: "nearest" });
```

## Dates and date libraries

Times accept `Date` (local wall-clock time), dayjs/Moment (`hour()`/`minute()` preserve `utc()` and `tz()` zones), date-fns (`Date`), and Temporal/Luxon objects. Only time of day counts; the column defines the date.

```ts
import { minutesToDate, splitMinutes } from "@blueheartsworkshop/elastic-timetable-react";

const day = new Date(2026, 11, 1); // date of the item's column
const apply = (e: ItemChangeEvent<Booking>) => {
  // Date: use startOnAxis / endOnAxis so overnight ends land on the next day.
  const start = minutesToDate(day, e.startOnAxis);
  const end = minutesToDate(day, e.endOnAxis);
  // Strings: formatMinutes(e.start), formatMinutes(e.end)
  // Temporal: Temporal.PlainTime.from(splitMinutes(e.start))
};
```

`minutesToDate` computes wall-clock minutes from midnight, keeping displayed times stable across DST transitions (whereas `addMinutes` adds elapsed time and can drift by an hour). Neither dayjs nor date-fns is a package dependency.

## Time formatting and `TimeAdapter`

Pass `timeAdapter` to change how times are written and read. The library adds no runtime dependency; without the prop, times are shown as `HH:mm`.

| Member            | Signature                                              | Default                                  |
| ----------------- | ------------------------------------------------------ | ---------------------------------------- |
| `formatTime`      | `(minutes: number) => string`                          | required                                 |
| `formatTimeRange` | `(startMinutes: number, endMinutes: number) => string` | two `formatTime` results with an en dash |
| `parseTime`       | `(input: TimeInput) => number`                         | `toMinutes`                              |

- `minutes` counts from 00:00 and can be `1440` or more on an axis past midnight, so wrap it with `splitMinutes`.
- The adapter applies to time-axis labels, empty-cell `aria-label`, the screen-reader time range on cards, collapsed range headers and toggles, drag, resize, pinned-top scheduling, external drop and range selection previews, keyboard drag announcements, and hidden find-in-page text of virtualized rows. `renderTime`, `renderCollapsedRange`, and `getCellLabel` still take precedence for what they render.
- A custom `parseTime` also drives layout, `backgroundRanges`, `now`, and `scrollToTime`. Move and resize events report plain numbers, so it must keep accepting `number` input.
- Create the adapter outside the component (or memoize it) so its reference stays stable.
- `resolveTimeAdapter(adapter?)` returns a `ResolvedTimeAdapter` with all three methods filled in, or `defaultTimeAdapter` when there is no adapter.

`createIntlTimeAdapter(locale?, options?)` is backed by `Intl.DateTimeFormat` and shows wall-clock time in any host time zone. `IntlTimeAdapterOptions`: `hour12`, `hourCycle`, `numberingSystem`, `hour` and `minute` (`"numeric" | "2-digit"`, default `"2-digit"`), and `rangeSeparator`. Ranges over midnight or a full day (including `24:00` ends) are formatted as two times joined by a dash.

### Temporal (`createTemporalTimeAdapter`, `temporalToMinutes`)

`createTemporalTimeAdapter(locale?, options?)` takes the same `options` as `createIntlTimeAdapter` (`TemporalTimeAdapterOptions` is an alias of `IntlTimeAdapterOptions`). Where the runtime has a native `Temporal.PlainTime`, it formats `Temporal.PlainTime` wall-clock values directly, without going through `Date`. Otherwise — no `Temporal`, or a polyfill the native `Intl.DateTimeFormat` does not accept — it returns the `createIntlTimeAdapter` result, so it is safe to call everywhere. It only changes formatting; `parseTime` is not set, so times still go through `toMinutes`.

`temporalToMinutes(value)` converts any `TemporalTimeLike` (`{ hour, minute, second?, millisecond? }`, such as a `Temporal.PlainTime` or `PlainDateTime`) to minutes since 00:00. Seconds become a fraction of a minute and `millisecond` is ignored. It throws a `RangeError` when the result is not finite.

```tsx
import { createTemporalTimeAdapter, temporalToMinutes } from "@blueheartsworkshop/elastic-timetable-react";

const timeAdapter = createTemporalTimeAdapter("en-US", { hour12: true });

// Use `temporalToMinutes` to feed Temporal values in as plain minutes.
const start = temporalToMinutes(Temporal.PlainTime.from("09:30")); // 570
```

### Recipes

The date libraries below are your app's dependencies, not the package's. Each recipe formats on a fixed date, so daylight saving time never shifts a label.

#### `Intl.DateTimeFormat`

```tsx
import { createIntlTimeAdapter, ElasticTimetable } from "@blueheartsworkshop/elastic-timetable-react";

const timeAdapter = createIntlTimeAdapter("en-US", { hour12: true });

<ElasticTimetable items={items} columns={columns} start="09:00" end="18:00" step={30} timeAdapter={timeAdapter} />;
```

#### dayjs

```ts
import { splitMinutes, type TimeAdapter } from "@blueheartsworkshop/elastic-timetable-react";
import dayjs from "dayjs";

const timeAdapter: TimeAdapter = {
  formatTime: (minutes) => {
    const { hour, minute } = splitMinutes(minutes);
    return dayjs(new Date(2000, 0, 1, hour, minute)).format("h:mm A");
  },
};
```

#### date-fns

```ts
import { splitMinutes, type TimeAdapter } from "@blueheartsworkshop/elastic-timetable-react";
import { format } from "date-fns";

const timeAdapter: TimeAdapter = {
  formatTime: (minutes) => {
    const { hour, minute } = splitMinutes(minutes);
    return format(new Date(2000, 0, 1, hour, minute), "h:mm a");
  },
};
```

#### Luxon

```ts
import { splitMinutes, type TimeAdapter } from "@blueheartsworkshop/elastic-timetable-react";
import { DateTime } from "luxon";

const timeAdapter: TimeAdapter = {
  formatTime: (minutes) =>
    DateTime.fromObject({ year: 2000, month: 1, day: 1, ...splitMinutes(minutes) }, { zone: "utc" }).toFormat("h:mm a"),
};
```

#### Temporal

```ts
import { splitMinutes, type TimeAdapter } from "@blueheartsworkshop/elastic-timetable-react";

// Requires a runtime with Temporal, or a polyfill.
const timeAdapter: TimeAdapter = {
  formatTime: (minutes) =>
    Temporal.PlainTime.from(splitMinutes(minutes)).toLocaleString("en-US", { hour: "numeric", minute: "2-digit" }),
};
```

### Arabic and RTL

Combine `dir="rtl"` (layout and arrow keys), `arMessages` (built-in labels and announcements), and an Arabic adapter (digits and day period).

```tsx
import { arMessages, createIntlTimeAdapter, ElasticTimetable } from "@blueheartsworkshop/elastic-timetable-react";

const timeAdapter = createIntlTimeAdapter("ar-SA", { numberingSystem: "arab" });

<div dir="rtl">
  <ElasticTimetable
    items={items}
    columns={columns}
    start="09:00"
    end="18:00"
    step={30}
    timeAdapter={timeAdapter}
    messages={arMessages}
  />
</div>;
```

## Undo / redo history (`createScheduleHistory`)

The table is controlled, so undo and redo live in your state. `createScheduleHistory(initial, options?)` is a small framework-independent store for that; it is exported by the core and all three adapters.

| Option    | Default     | Description                                                                                                               |
| --------- | ----------- | ------------------------------------------------------------------------------------------------------------------------- |
| `limit`   | `50`        | Maximum undo entries. `Infinity` removes the cap and `0` records none; negative or non-integer values throw `RangeError`. |
| `isEqual` | `Object.is` | Decides whether a new state is a change.                                                                                  |
| `clone`   | identity    | Copies states going in and out. Pass a deep copy if you mutate nested objects.                                            |

| API                             | Behavior                                                                                                                                             |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `push(next, label?)`            | Records a new state (a value or `(current) => next`) and clears the redo entries. Does nothing when `isEqual` reports no change.                     |
| `replace(next, label?)`         | Changes the current state without adding an undo entry; undo and redo entries are kept.                                                              |
| `undo()` / `redo()`             | Moves one step and returns the new state, or `undefined` when there is nothing to move to.                                                           |
| `batch(fn, label?)`             | Groups the synchronous `push` calls in `fn` into one undo step. Batches nest; if `fn` throws, its changes are rolled back and the error is rethrown. |
| `clear()`                       | Drops both undo and redo entries and keeps the current state.                                                                                        |
| `reset(initial, label?)`        | Replaces the current state and drops the whole history, for example after loading another day.                                                       |
| `getSnapshot()`                 | Returns `{ present, past, future, canUndo, canRedo, label? }`. The same object is returned until the history changes.                                |
| `subscribe(listener)`           | Calls `listener(snapshot)` after each change (once per outermost batch) and returns an unsubscribe function.                                         |
| `historyKeyAction(event)`       | Returns `"undo"` for `Ctrl/Cmd+Z`, `"redo"` for `Ctrl/Cmd+Shift+Z` or `Ctrl+Y`, otherwise `null`.                                                    |
| `applyItemChange(items, event)` | Returns a new array with the column, start and end of one `ItemChangeEvent` applied.                                                                 |

Attach the shortcut handler to an element around the schedule rather than to `window`, so text fields elsewhere keep their own undo.

```tsx
import {
  applyItemChange,
  applyItemReorder,
  createScheduleHistory,
  ElasticTimetable,
  historyKeyAction,
  type ItemChangeEvent,
} from "@blueheartsworkshop/elastic-timetable-react";
import { useState, useSyncExternalStore } from "react";

function Schedule() {
  const [history] = useState(() => createScheduleHistory(initialItems));
  const { present, canUndo, canRedo } = useSyncExternalStore(
    history.subscribe,
    history.getSnapshot,
    history.getSnapshot,
  );
  const change = (e: ItemChangeEvent<Booking>) => history.push((items) => applyItemChange(items, e), e.kind);

  return (
    <div
      onKeyDown={(event) => {
        const action = historyKeyAction(event);
        if (!action) return;
        event.preventDefault();
        history[action]();
      }}
    >
      <button type="button" disabled={!canUndo} onClick={() => history.undo()}>
        Undo
      </button>
      <button type="button" disabled={!canRedo} onClick={() => history.redo()}>
        Redo
      </button>
      <ElasticTimetable
        items={present}
        columns={columns}
        start="09:00"
        end="18:00"
        step={30}
        onItemMove={change}
        onItemResize={change}
        onItemReorder={(e) => history.push((items) => applyItemReorder(items, e), "reorder")}
      />
    </div>
  );
}
```

```vue
<script setup lang="ts">
import { createScheduleHistory } from "@blueheartsworkshop/elastic-timetable-vue";
import { onScopeDispose, shallowRef } from "vue";

const history = createScheduleHistory(initialItems);
const snapshot = shallowRef(history.getSnapshot());
onScopeDispose(history.subscribe((next) => (snapshot.value = next)));
// Template: :items="snapshot.present", :disabled="!snapshot.canUndo"
</script>
```

```svelte
<script lang="ts">
  import { createScheduleHistory } from "@blueheartsworkshop/elastic-timetable-svelte";

  const history = createScheduleHistory(initialItems);
  let snapshot = $state.raw(history.getSnapshot());
  $effect(() => {
    snapshot = history.getSnapshot();
    return history.subscribe((next) => (snapshot = next));
  });
  // Markup: items={snapshot.present}, disabled={!snapshot.canUndo}
</script>
```

## Large tables and theming summary

- **Automatic 2D virtualization:** From `1,500` body cells upward, only nearby rows and columns render via CSS Grid while keeping off-screen items searchable with `Ctrl+F` (`hidden="until-found"`, disable virtualization with `virtualize={false}`). See [Rendering performance](./performance.md).
- **Theming and dark mode:** Override `--et-*` variables and toggle color schemes via `.et--light`/`.et--dark` or `--et-color-scheme`. Ships the Astryx bridge (`themes/astryx.css`) and three standalone presets (`neutral`, `matcha`, `y2k`). See [Theming and dark mode](./theming.md) and [Customizing styles](./customizing.md).

## Using the core directly

![Core computeLayout pipeline](./images/api-core-flow-en.svg)

```ts
import { computeLayout } from "@blueheartsworkshop/elastic-timetable";

const layout = computeLayout(items, columns, {
  start: "09:00",
  end: "18:00",
  step: 10,
  mode: "start",
  maxBarLanes: 3,
});
layout.rows; // [{ index, start, end, lines }]
layout.placements; // cards { row, line, columnIndex, ... } and bars { rowStart, rowEnd, lane, ... }
layout.hiddenBars; // bars omitted per column by maxBarLanes
layout.skipped; // items outside range or in unknown columns
```

Use the official packages for React 19, Vue 3.5+, and Svelte 5 (see [Vue, Svelte & Web Component guides](./frameworks.md); other frameworks can also use the [Web Component](#web-component)). On React 18, plain DOM, or other frameworks, wire placements directly into CSS Grid with `@blueheartsworkshop/elastic-timetable` and `/dom` controllers.

```ts
const grid = document.querySelector<HTMLElement>("#schedule")!;
grid.style.display = "grid";
grid.style.gridTemplateColumns = `4.5rem repeat(${layout.columns.length}, minmax(9rem, 1fr))`;

for (const p of layout.placements) {
  if (p.kind !== "card") continue;
  const card = document.createElement("div");
  card.style.gridRow = String(layout.headerRowCount + p.row + 1);
  card.style.gridColumn = String(p.columnIndex + 2);
  card.textContent = p.itemId;
  grid.append(card);
}
```

## Declarative YAML/JSON Timetable Template Spec

A `TimetableSpec` defines a timetable as data. It requires `columns` and accepts optional `version` (`1`), `view`, `locale`, `timeAxis`, `items`, and `monthOptions`. Each item's `columnId` must refer to a leaf column.

```yaml
version: 1
timeAxis:
  start: "09:00"
  end: "18:00"
  stepMinutes: 30
columns:
  - id: room-a
items:
  - id: booking-1
    columnId: room-a
    start: "09:00"
    end: "09:30"
```

Parse JSON with `JSON.parse` or YAML with your application's YAML parser before calling the spec API. Import the API from `@blueheartsworkshop/elastic-timetable/spec` or from the package root.

- `validateTimetableSpec(input)` returns the validated input as a `TimetableSpec`.
- `resolveTimetableFromSpec(input)` validates the input and returns a `ResolvedTimetableSpec` with `columns`, `items`, `timeAxis`, `view`, `locale`, and `monthOptions`. It maps `columnId` to `column` and `stepMinutes` to `step`. The default axis is `00:00` to `24:00` in 60-minute steps.
- Both functions throw `TimetableSpecError` on invalid input. Each entry in `error.issues` has a `path`, `code`, and `message`.

```ts
import { computeLayout } from "@blueheartsworkshop/elastic-timetable";
import { resolveTimetableFromSpec } from "@blueheartsworkshop/elastic-timetable/spec";

const spec = resolveTimetableFromSpec(JSON.parse(jsonText));
const layout = computeLayout(spec.items, spec.columns, spec.timeAxis);
```

Use the bundled [JSON Schema Draft 2020-12](../packages/core/schema/timetable-spec.schema.json) for editor completion and schema validation. Runtime validation also checks constraints such as unique IDs and leaf-column references.

## Exported TypeScript types

- **Core (`@blueheartsworkshop/elastic-timetable`)**: `ColumnDef` (`width`, `minWidth`, `pinned`), `LeafColumn`, `ColumnPin`, `ColumnResizeEvent`, `ColumnReorderEvent`, `ColumnReorderPreview`, `ColumnSiblingInfo`, `ColumnReorderTarget`, `ResizeEdge` (`"start" | "end"`), `TimetableItem`, `LayoutOptions`, `TimetableLayout`, `Placement`, `CardPlacement`, `BarPlacement`, `Row`, `HeaderCell`, `PinnedTopItem`, `RenderPinnedTopItemContext`, `MoveToPinnedTopEvent`, `ScheduleFromPinnedTopEvent`, `PinnedTopMoveEvent`, `PinnedTopGroup`, `BackgroundRangeKind`, `BackgroundRange`, `BackgroundBandPlacement`, `ResolvedBackgroundRanges`, `CollapsedRangeSummary`, `CollapsedRangesOptions`, `CollapsedRangesResult`, `NowIndicatorMode`, `NowIndicatorPosition`, `OverlapCandidate`, `FindOverlappingOptions`, `SelectionAction`, `SelectionChangeEvent`, `ComputeNextSelectionOptions`, `ComputeNextSelectionResult`, `BatchMoveMember`, `BatchItemMoveEvent`, `BatchMoveBuildResult`, `TimeAdapter`, `ResolvedTimeAdapter`, `IntlTimeAdapterOptions`, `ScheduleHistory`, `ScheduleHistoryOptions`, `ScheduleHistorySnapshot`, `HistoryKeyAction`.
- **History helpers (`@blueheartsworkshop/elastic-timetable`)**: `createScheduleHistory`, `historyKeyAction`, `applyItemChange`.
- **Time and message helpers (`@blueheartsworkshop/elastic-timetable`)**: `createIntlTimeAdapter`, `createTemporalTimeAdapter`, `temporalToMinutes`, `TemporalTimeLike`, `TemporalTimeAdapterOptions`, `resolveTimeAdapter`, `defaultTimeAdapter`, `enMessages`, `koMessages`, `jaMessages`, `arMessages`.
- **Column resize & reorder helpers (`@blueheartsworkshop/elastic-timetable`)**: `DEFAULT_COLUMN_RESIZE_MIN`, `DEFAULT_COLUMN_RESIZE_STEP`, `DEFAULT_COLUMN_RESIZE_LARGE_STEP`, `clampColumnWidth`, `computeResizedWidth`, `applyColumnResize`, `findReorderableSiblings`, `computeColumnReorderTarget`, `buildColumnReorder`, `applyColumnReorder`, `resolveColumnDropResult`.
- **Index, agenda & month helpers (`@blueheartsworkshop/elastic-timetable`)**: `createIntervalIndex`, `IntervalIndex`, `IntervalIndexEntry`, `IntervalIndexOptions`, `computeAgenda`, `AgendaEntry`, `AgendaGroup`, `AgendaResult`, `ComputeAgendaOptions`, `computeMonthGrid`, `MonthGridEntry`, `MonthGridDay`, `MonthGridWeek`, `MonthGridResult`, `ComputeMonthGridOptions`, `MonthViewOptions`, `TimetableView`.
- **Selection, batch & overlap helpers (`@blueheartsworkshop/elastic-timetable`)**: `findOverlappingItems`, `normalizeSelectedIds`, `orderedItemIds`, `computeNextSelection`, `collectBatchMembers`, `clampBatchTarget`, `buildBatchMove`, `applyItemsMove`, `computeGuardedCanDropBatch`.
- **Range helpers (`@blueheartsworkshop/elastic-timetable`)**: `collapsedRangeKey`, `resolveBackgroundRanges`, `composeCellDisabled`, `computeCollapsedRanges`, `defaultCollapsedRangeLabel`, `computeNowIndicator`.
- **React (`@blueheartsworkshop/elastic-timetable-react`)**: `ElasticTimetableProps`, `ElasticTimetableHandle`, `ScrollToOptions`, `ItemChangeEvent`, `ResizeEdges` (`"end" | "start" | "both"`), `DropResult` (`boolean | string`), `DragMessage`, `RangeSelectEvent`, `ExternalDropEvent`, `CellInfo`, `RenderItemContext`, `ItemActionInfo`.

## Web Component

`@blueheartsworkshop/elastic-timetable-wc` provides the `<elastic-timetable>` custom element. It has no third-party runtime dependencies and re-exports the core types and utilities of `@blueheartsworkshop/elastic-timetable`. Styles are `@blueheartsworkshop/elastic-timetable-wc/styles.css` and `themes/astryx*.css`. See the [Web Component guide](./frameworks.md#web-component) for an example.

### Exports

- `defineElasticTimetableElement(tagName = "elastic-timetable"): boolean` — Registers the element. SSR and Node safe; returns `false` on duplicate registration.
- `ELASTIC_TIMETABLE_TAG` — `"elastic-timetable"`
- `ElasticTimetableElement` — Element class that renders into the Light DOM and implements `ElasticTimetableHandle` (`focusItem`, `scrollToTime`, `scrollToNow`, `scrollToColumn`) and adds `refresh`.

### Attributes and properties

- Observed HTML attributes: `start`, `end`, `step`, `mode`, `min-lines`, `max-bar-lanes`, `now`, `now-indicator`, `virtualize`, `virtualize-threshold`, `find-in-page`, `pinned-top-label`, `column-footer-label`, `time-column-label`, `resizable-columns`, `collapse-empty-ranges`, `collapsed-group-ids`, `default-collapsed-group-ids`, `responsive`, `dir`, `aria-label`
- The group ID attributes accept comma-separated values. Set `collapsedGroupIds` or `defaultCollapsedGroupIds` to an array in JavaScript.
- JS properties: `items`, `columns`, `backgroundRanges`, `pinnedTopItems`, `selectedIds`, `activeItemId`, `messages`, `timeAdapter`, `resizeEdges`, `nextDayColumn`, `externalDropDuration`, `pinnedTopDropDuration`, `isCellDisabled`, `cellClassName`, `itemClassName`, `getItemText`, `pinnedTopItemClassName`, `getPinnedTopItemText`, `getCellLabel`, `getDragMessage`
- Guard callback properties: `canDragItem`, `canDropItem`, `canDropItems`, `canReorderItem`, `canMoveToPinnedTop`, `canScheduleFromPinnedTop`, `canMovePinnedTopItem`, `canSelectRange`, `canDropExternal`, `canReorderColumn`
- Boolean attributes (`find-in-page`, `resizable-columns`) are on when present and off when set to `"false"`.

`pinnedTopItemClassName(item)` returns an optional CSS class for the pinned card. `getPinnedTopItemText(item)` supplies its drag announcement label and defaults to the item’s string `title` or its `id`. Use `renderPinnedTopItem` to customize visible card content.

### Event map

Each interaction is available as a callback property and as a bubbling, composed `CustomEvent`. To activate an event-driven feature, set its callback property or register a listener directly on `<elastic-timetable>`, for example with `timetable.addEventListener("et-item-move", ...)`. Activate the feature this way before handling its events through ancestor delegation.

`event.detail` is the same object the callback receives. Callbacks with several arguments are wrapped as follows; every other event passes the callback's event or cell object as is.

| Events                                                          | `event.detail`              |
| --------------------------------------------------------------- | --------------------------- |
| `et-item-click`, `et-item-double-click`, `et-item-context-menu` | `{ item, placement, info }` |
| `et-item-hover`                                                 | `{ item, placement }`       |
| `et-header-click`                                               | `{ cell, info }`            |
| `et-pinned-top-item-click`, `et-pinned-top-item-double-click`   | `{ item, info }`            |
| `et-pinned-top-cell-click`                                      | `LeafColumn`                |
| `et-selection-change`                                           | `SelectionChangeEvent`      |
| `et-collapsed-range-toggle`                                     | `{ range, expanded }`       |
| `et-collapsed-group-ids-change`                                 | `{ ids }`                   |

The `ElasticTimetableEventMap` type maps each event name to its `CustomEvent` type.

| Event                             | Callback property            |
| --------------------------------- | ---------------------------- |
| `et-item-click`                   | `onItemClick`                |
| `et-item-double-click`            | `onItemDoubleClick`          |
| `et-item-context-menu`            | `onItemContextMenu`          |
| `et-item-hover`                   | `onItemHover`                |
| `et-cell-click`                   | `onCellClick`                |
| `et-cell-double-click`            | `onCellDoubleClick`          |
| `et-header-click`                 | `onHeaderClick`              |
| `et-item-move`                    | `onItemMove`                 |
| `et-items-move`                   | `onItemsMove`                |
| `et-item-resize`                  | `onItemResize`               |
| `et-item-reorder`                 | `onItemReorder`              |
| `et-range-select`                 | `onRangeSelect`              |
| `et-external-drop`                | `onExternalDrop`             |
| `et-selection-change`             | `onSelectionChange`          |
| `et-column-resize`                | `onColumnResize`             |
| `et-column-reorder`               | `onColumnReorder`            |
| `et-item-move-to-pinned-top`      | `onItemMoveToPinnedTop`      |
| `et-pinned-top-item-click`        | `onPinnedTopItemClick`       |
| `et-pinned-top-item-double-click` | `onPinnedTopItemDoubleClick` |
| `et-pinned-top-cell-click`        | `onPinnedTopCellClick`       |
| `et-pinned-top-item-schedule`     | `onPinnedTopItemSchedule`    |
| `et-pinned-top-item-move`         | `onPinnedTopItemMove`        |
| `et-collapsed-range-toggle`       | `onCollapsedRangeToggle`     |
| `et-collapsed-group-ids-change`   | `onCollapsedGroupIdsChange`  |

### Renderers

The `renderItem`, `renderTime`, `renderColumnHeader`, `renderColumnFooter`, `renderPinnedTopItem`, and `renderCollapsedRange` properties return `string | Node | null`. Strings are inserted safely as `textContent`.

## Buffer before / after padding

| Prop           | Type     | Default | Description                                                                                                                            |
| -------------- | -------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `bufferBefore` | `number` | —       | Reserved padding time in minutes before the item (positive finite numbers take effect). Renders `.et-card-buffer--before` on the card. |
| `bufferAfter`  | `number` | —       | Reserved padding time in minutes after the item (positive finite numbers take effect). Renders `.et-card-buffer--after` on the card.   |

Both props are defined on [`TimetableItem`](/api/#timetableitem) and are included in CSV export (`exportToCsv`) and iCalendar export (`exportToIcs` when `includeBuffers: true`).

## Group ID linked highlighting

| Prop      | Type     | Default | Description                                                                                                                                                                                                |
| --------- | -------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `groupId` | `string` | —       | Optional linked reservation group id for multi-step highlighting across cards and duration bars. Cards and bars sharing the same `groupId` receive the `.et-card--linked` / `.et-bar--linked` CSS classes. |

Used together with `activeItemId` for controlled highlighting; see [Linked highlight & callbacks (V10)](#V10---linked-highlight--callbacks) in the behavior spec.

## Collapsible column groups

| Prop          | Type      | Default | Description                                                                                                                           |
| ------------- | --------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `collapsible` | `boolean` | —       | When set on a [`ColumnDef`](/api/#columndef) that has `children`, allows the group to be collapsed into a single summary leaf column. |

Related props: [`collapsedGroupIds`](#collapsedgroupids--defaultcollapsedgroupids--oncollapsedgroupidschange), [`defaultCollapsedGroupIds`](#defaultcollapsedgroupids), [`onCollapsedGroupIdsChange`](#oncollapsedgroupidschange).

## `collapsedGroupIds` / `defaultCollapsedGroupIds` / `onCollapsedGroupIdsChange`

| Prop                        | Type                      | Default | Description                                                                        |
| --------------------------- | ------------------------- | ------- | ---------------------------------------------------------------------------------- |
| `collapsedGroupIds`         | `readonly string[]`       | —       | Controlled ids of collapsible column groups currently rendered as summary leaves.  |
| `defaultCollapsedGroupIds`  | `readonly string[]`       | —       | Initial ids of collapsible column groups when `collapsedGroupIds` is uncontrolled. |
| `onCollapsedGroupIdsChange` | `(ids: string[]) => void` | —       | Fired when a collapsible column group is toggled open/closed.                      |

All three are defined on [`LayoutOptions`](/api/#layoutoptions) and passed through to [`ElasticTimetableProps`](#elastic timetable props).

## `responsive` preset

`responsive="snap"` adds `.et--snap-columns`, which sets `scroll-snap-align: start` on headers and cells. Put `.et-snap-scroller` on the horizontal scroll wrapper, as in the usage example, to apply `overflow-x: auto` and `scroll-snap-type: x mandatory`.

`responsive="compact"` adds `.et--compact-mobile` alongside the snap class. At viewport widths up to 640px, it uses smaller defaults for the time-axis width, minimum column width, cell padding, and font size.

## `findAvailableSlots` API

```ts
export function findAvailableSlots<T extends TimetableItem>(options: FindAvailableSlotsOptions<T>): AvailableSlot[];
```

```ts
export interface FindAvailableSlotsOptions<T extends TimetableItem = TimetableItem> {
  readonly columns: readonly ColumnDef[];
  readonly items: readonly T[];
  readonly start: TimeInput;
  readonly end: TimeInput;
  readonly step: number;
  readonly duration: number;
  readonly columnIds?: readonly string[];
  readonly nextDayColumn?: NextDayColumnOption;
  readonly backgroundRanges?: readonly BackgroundRange[];
  readonly blockedKinds?: readonly BackgroundRangeKind[];
  readonly isCellDisabled?: (column: LeafColumn, rowMinutes: number) => boolean;
  readonly includeBuffers?: boolean;
  readonly requestBufferBefore?: number;
  readonly requestBufferAfter?: number;
  readonly maxOverlap?: number;
  readonly after?: TimeInput;
  readonly limit?: number;
  readonly parseTime?: (input: TimeInput) => number;
  readonly formatTime?: (minutes: number) => string;
}
```

Returns `AvailableSlot[]` where each slot has `columnId`, `start`, `end`, `startLabel`, `endLabel`. Buffers from items are respected when `includeBuffers: true` (default). `requestBufferBefore` / `requestBufferAfter` shift the requested slot window. `maxOverlap` caps concurrent overlap count. `after` offsets the start of the search axis.

By default, `findAvailableSlots` accounts for overnight carry-over into the leaf at the same position in the next outermost group. Set `nextDayColumn` to a `(columnId) => string | undefined` function to supply your own target column IDs, or use `false` to disable carry-over. Return `undefined` from the function to skip carry-over for that column.

## `findOverlappingItems` API

`findOverlappingItems(items, candidate, options?)` returns items that overlap the candidate interval. Supply the same mapping function as `FindOverlappingOptions.nextDayColumn` to check items carried into the candidate’s column. Omitting the option or setting it to `false` checks only the candidate’s own column. Pass both `axisStart` and `axisEnd` to normalize times against the timetable axis.

## `createIntervalIndex` API

`createIntervalIndex(items, options)` builds a static, zero-dependency interval index (sorted `Float64Array`s with a prefix maximum of ends) so that overlap checks per leaf column avoid scanning every item. It does not follow later changes to `items`; rebuild it when they change. Items in unknown columns are left out, and `end` before `start` on a non-numeric `end` is treated as past midnight, as on the timetable axis.

```ts
export function createIntervalIndex<T extends TimetableItem = TimetableItem>(
  items: readonly T[],
  options: IntervalIndexOptions,
): IntervalIndex<T>;

export interface IntervalIndexOptions {
  readonly columns: readonly ColumnDef[];
  readonly start: TimeInput; // first time on the axis (inclusive)
  readonly end: TimeInput; // last time on the axis (exclusive)
  readonly nextDayColumn?: NextDayColumnOption;
  readonly includeBuffers?: boolean; // widen items by bufferBefore / bufferAfter; default false
  readonly parseTime?: (input: TimeInput) => number; // default toMinutes
}

export interface IntervalIndex<T extends TimetableItem = TimetableItem> {
  readonly query: (
    columnId: string,
    start: TimeInput,
    end: TimeInput,
    options?: { excludeId?: string },
  ) => IntervalIndexEntry<T>[];
  readonly hasOverlap: (
    columnId: string,
    start: TimeInput,
    end: TimeInput,
    options?: { excludeId?: string },
  ) => boolean;
  readonly countMaxOverlap: (
    columnId: string,
    start: TimeInput,
    end: TimeInput,
    options?: { excludeId?: string },
  ) => number;
  readonly size: number; // a carried-over overnight part counts separately
}

export interface IntervalIndexEntry<T extends TimetableItem = TimetableItem> {
  readonly item: T;
  readonly columnId: string;
  readonly start: number; // axis minutes
  readonly end: number;
  readonly carriedOver: boolean; // the part of an overnight item carried into the next day's column
}
```

- `query` returns the entries overlapping `[start, end)`, sorted by start and then end. Touching endpoints do not overlap, and an empty query range returns `[]`.
- `hasOverlap` is `query(...).length > 0`; `countMaxOverlap` returns the most entries running at the same moment within the range.
- `excludeId` skips the item with that id, which is useful when checking where a dragged item may go.
- `nextDayColumn` follows the same rules as in `findAvailableSlots` (default: the leaf at the same position in the next outermost group; `false` disables carry-over).
- It throws a `RangeError` when `start` or `end` is not finite, or when `end` is not after `start`.

```ts
import { createIntervalIndex } from "@blueheartsworkshop/elastic-timetable";

const index = createIntervalIndex(items, { columns, start: "09:00", end: "18:00", includeBuffers: true });

index.hasOverlap("room-a", "10:00", "10:30", { excludeId: dragged.id }); // boolean
index.query("room-a", "10:00", "11:00"); // IntervalIndexEntry[]
index.countMaxOverlap("room-a", "09:00", "18:00"); // peak concurrent bookings
```

## `computeAgenda` API

`computeAgenda(items, columns, options)` is a zero-dependency view model for a list (agenda) view of the same items and columns a timetable shows. It groups entries by leaf column and sorts each column by start, end, `order`, and input order. It validates items like `computeLayout`: a duplicate item id throws an `Error`, and a non-finite `order` throws a `RangeError`.

```ts
export function computeAgenda<T extends TimetableItem = TimetableItem>(
  items: readonly T[],
  columnDefs: readonly ColumnDef[],
  options: ComputeAgendaOptions,
): AgendaResult<T>;

export interface ComputeAgendaOptions {
  readonly start: TimeInput; // first time on the axis (inclusive)
  readonly end: TimeInput; // last time on the axis (exclusive)
  readonly nextDayColumn?: NextDayColumnOption;
  readonly collapsedGroupIds?: readonly string[]; // flatten these groups into one summary leaf column
  readonly timeAdapter?: TimeAdapter; // parses times and formats `timeLabel`
  readonly includeEmptyColumns?: boolean; // default false
}

export interface AgendaResult<T extends TimetableItem = TimetableItem> {
  readonly groups: readonly AgendaGroup<T>[]; // in column order
  readonly skipped: readonly SkippedItem[];
}

export interface AgendaGroup<T extends TimetableItem = TimetableItem> {
  readonly column: LeafColumn;
  readonly entries: readonly AgendaEntry<T>[];
}

export interface AgendaEntry<T extends TimetableItem = TimetableItem> {
  readonly item: T;
  readonly columnId: string; // may be a collapsed group's summary column or a next-day column
  readonly start: number; // minutes on that column's axis
  readonly end: number;
  readonly timeLabel: string; // start–end formatted by the time adapter
  readonly carriedOver: boolean;
}
```

- Items whose column is a child of a collapsed group are listed in that group's summary column.
- An overnight item gets an extra `carriedOver: true` entry in the next-day column (see `nextDayColumn`).
- `skipped` reports items with an unknown column (`"unknown-column"`) or entirely outside the axis (`"out-of-range"`).
- Columns without entries are left out unless `includeEmptyColumns` is `true`.
- It throws a `RangeError` when `start` or `end` is not finite, or when `end` is not after `start`.

```ts
import { computeAgenda, createIntlTimeAdapter } from "@blueheartsworkshop/elastic-timetable";

const { groups, skipped } = computeAgenda(items, columns, {
  start: "09:00",
  end: "18:00",
  timeAdapter: createIntlTimeAdapter("en-US", { hour12: true }),
});

for (const { column, entries } of groups) {
  console.log(column.label);
  for (const entry of entries) console.log(`${entry.timeLabel} ${entry.item.id}`);
}
```

## `computeMonthGrid` API

`computeMonthGrid(items, columns = [], options = {})` is a zero-dependency view model for a month calendar. It generates seven columns and four to six complete weeks, including leading and trailing dates, and groups items by date. Import the function and all five types below from `@blueheartsworkshop/elastic-timetable`.

```ts
export function computeMonthGrid<T extends TimetableItem = TimetableItem>(
  items: readonly T[],
  columns?: readonly ColumnDef[],
  options?: ComputeMonthGridOptions<T>,
): MonthGridResult<T>;

export interface ComputeMonthGridOptions<T extends TimetableItem = TimetableItem> {
  readonly year?: number;
  readonly month?: number;
  readonly weekStartsOn?: 0 | 1;
  readonly today?: string;
  readonly start?: TimeInput;
  readonly end?: TimeInput;
  readonly timeAdapter?: TimeAdapter;
  readonly getItemDate?: (item: T) => string | undefined;
}

export interface MonthGridResult<T extends TimetableItem = TimetableItem> {
  readonly year: number;
  readonly month: number;
  readonly weekStartsOn: 0 | 1;
  readonly weekdays: readonly number[];
  readonly weeks: readonly MonthGridWeek<T>[];
  readonly skipped: readonly SkippedItem[];
}

export interface MonthGridWeek<T extends TimetableItem = TimetableItem> {
  readonly weekIndex: number;
  readonly days: readonly MonthGridDay<T>[];
}

export interface MonthGridDay<T extends TimetableItem = TimetableItem> {
  readonly date: string;
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly dayOfWeek: number;
  readonly isCurrentMonth: boolean;
  readonly isToday: boolean;
  readonly entries: readonly MonthGridEntry<T>[];
}

export interface MonthGridEntry<T extends TimetableItem = TimetableItem> {
  readonly item: T;
  readonly date: string;
  readonly start: number;
  readonly end: number;
  readonly timeLabel: string;
}
```

### Options and date inference

Each explicit `year` or `month` takes precedence independently. If either is omitted, the first source below that yields a valid date supplies the missing field or fields.

1. `options.today`.
2. Column IDs in input order. For each top-level column, check its own ID first, then the IDs of its immediate children in order. The scan stops at that depth.
3. Item dates in input order, using `getItemDate(item)` when supplied and `item.column` otherwise.
4. The host's current local year and month.

`weekStartsOn` defaults to `0` (Sunday). `1` starts on Monday. At runtime all values other than `1` resolve to `0`. `today` defaults to `undefined`. It marks a cell only when it exactly matches that cell's date. Falling back to the current month for inference leaves the today marker unset.

`start` and `end` default to `0` and `1440` minutes. The resolved `timeAdapter` parses supplied times and formats `timeLabel`. It defaults to `defaultTimeAdapter`. If the parsed axis end is earlier than the start and the supplied `end` is nonnumeric, the function adds `1440` to the end before checking the bounds.

### Mapping, ordering, and validation

- An item date must be a zero-padded calendar date in `YYYY-MM-DD` form, such as `"2026-12-03"`. The resolver result is authoritative, so `undefined` from a supplied resolver skips the item even if `item.column` is a valid date. Column IDs are an inference source and an item date does not have to appear in `columns`.
- The grid uses UTC calendar arithmetic. JavaScript's `Date.UTC` maps explicit years `1`–`99` to `1901`–`1999` when building cells, while the result's `year` retains the supplied value. The date parser rejects strings with years `0000`–`0099` because the UTC round trip changes the year.
- A valid date can receive items in any generated cell, including an adjacent-month date. A missing, malformed, or invalid date yields `{ itemId, reason: "unknown-column" }`. A valid date outside the generated weeks yields `{ itemId, reason: "out-of-range" }`. `skipped` preserves input order.
- The axis bounds drive overnight normalization. If an item starts before the axis start and adding one day would put it before the axis end, both its start and end shift forward one day. An end earlier than the normalized start shifts forward a day. The entry stays on its resolved date and retains the full normalized interval even if the times fall outside the axis.
- Within a day, sort keys are normalized start, normalized end, and finite `order`, all ascending. Omitted `order` sorts after any supplied `order` at equal times. Input order breaks ties.
- The function throws `RangeError` for a year outside the integer range `1`–`9999`, a month outside the integer range `1`–`12`, a non-finite axis bound, or a normalized axis end at or before the start. A duplicate item ID throws `Error` and a supplied non-finite `order` throws `RangeError`, even for items whose dates would be skipped. Time parsing errors propagate for the axis bounds and for entries that map to a cell.

`MonthGridResult` reports the target year and month and the display order of weekday indices (`0` Sunday through `6` Saturday). Its weeks run in chronological order with zero-based `weekIndex` and seven days per week. Each `MonthGridDay` has a one-based month and day, a Sunday-based `dayOfWeek`, flags for the target month and exact today match, and sorted entries. Each `MonthGridEntry` holds the original item, the cell's date, normalized minute values, and the formatted range.

```ts
import { computeMonthGrid } from "@blueheartsworkshop/elastic-timetable";

const grid = computeMonthGrid([{ id: "1", column: "2026-12-01", start: "22:00", end: "02:00" }], [], {
  weekStartsOn: 1,
  today: "2026-12-10",
});
const day = grid.weeks.flatMap((week) => week.days).find(({ date }) => date === "2026-12-01");
console.log(day?.entries[0]?.timeLabel);
```

## Export to iCalendar (`exportToIcs`)

```ts
export function exportToIcs<T extends TimetableItem>(
  items: readonly T[],
  columns: readonly ColumnDef[],
  options: ExportIcsOptions<T> = {},
): string;
```

```ts
export interface ExportIcsOptions<T extends TimetableItem = TimetableItem> {
  readonly prodId?: string;
  readonly date?: string | ((column: LeafColumn) => string);
  readonly getSummary?: (item: T, column: LeafColumn) => string | undefined;
  readonly getDescription?: (item: T, column: LeafColumn) => string | undefined;
  readonly getLocation?: (item: T, column: LeafColumn) => string | undefined;
  readonly includeBuffers?: boolean;
  readonly parseTime?: (input: TimeInput) => number;
  readonly axisStart?: TimeInput;
  readonly axisEnd?: TimeInput;
  readonly getUid?: (item: T, column: LeafColumn, startDate: string) => string;
}
```

Exports an RFC 5545 `VCALENDAR` string. The default date is `"1970-01-01"`. Set `date` to a `YYYY-MM-DD` string or a function that returns one per column. `DTSTART` and `DTEND` use floating time without a `TZID` or UTC `Z` suffix. Zero-duration events omit `DTEND`. Long lines fold at UTF-8 character boundaries using CRLF and a space. Each line is at most 75 octets, including the leading space on a continuation line.

With `axisStart` and `axisEnd`, an item shifts forward one day if it starts before the axis start or ends after the axis end. An end earlier than its start is treated as crossing midnight. `getUid(item, column, startDate)` supplies a custom UID and receives the adjusted start date in `YYYYMMDD` format. The default UID appends `@elastic-timetable` to the escaped item ID.

`prodId` defaults to `"-//elastic-timetable//EN"`. The summary defaults to the item ID and the location defaults to the column label. `includeBuffers` defaults to `true` and exports positive finite buffers as `X-ET-BUFFER-BEFORE` and `X-ET-BUFFER-AFTER`.

## Export to CSV (`exportToCsv`)

```ts
export function exportToCsv<T extends TimetableItem>(
  items: readonly T[],
  columns: readonly ColumnDef[],
  options: ExportCsvOptions<T> = {},
): string;
```

```ts
export interface ExportCsvOptions<T extends TimetableItem = TimetableItem> {
  readonly bom?: boolean;
  readonly extraColumns?: readonly CsvExtraColumn<T>[];
  readonly parseTime?: (input: TimeInput) => number;
  readonly formatTime?: (minutes: number) => string;
  readonly sanitizeFormulas?: boolean;
  readonly axisStart?: TimeInput;
  readonly axisEnd?: TimeInput;
}
```

Exports RFC 4180 CSV with CRLF line endings. Column order: `id`, `columnId`, `column`, `start`, `end`, `duration`, `bufferBefore`, `bufferAfter`, `groupId`, `order`, then any extra columns. `bufferBefore` / `bufferAfter` / `groupId` are always included (empty string when not set).

`sanitizeFormulas` defaults to `true` and prefixes a single quote to string headers and values that start with `=`, `+`, `-`, `@`, a tab, or a carriage return. `axisStart` and `axisEnd` normalize overnight times the same way as iCalendar export. `formatTime` receives the adjusted minute values.

### Renderers

The `renderItem`, `renderTime`, `renderColumnHeader`, `renderColumnFooter`, `renderPinnedTopItem`, and `renderCollapsedRange` properties return `string | Node | null`. Strings are inserted safely as `textContent`.
