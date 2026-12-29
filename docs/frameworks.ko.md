# Vue · Svelte · Web Component 가이드

[English](./frameworks.md)

`@blueheartsworkshop/elastic-timetable-vue`(Vue `^3.5.0`)와 `@blueheartsworkshop/elastic-timetable-svelte`(Svelte `^5.20.0`, Runes & Snippets)는 `@blueheartsworkshop/elastic-timetable-react`와 **100% 동일한 기능 스펙**을 제공합니다. 세 패키지는 모두 `@blueheartsworkshop/elastic-timetable/dom` 컨트롤러와 `@blueheartsworkshop/elastic-timetable/styles.css` 단일 원본을 공유합니다.

- Vue 3 라이브 데모: [elastic-timetable Vue 3 데모](https://blueheartsworkshop.github.io/elastic-timetable/demos/vue/)
- Svelte 5 라이브 데모: [elastic-timetable Svelte 5 데모](https://blueheartsworkshop.github.io/elastic-timetable/demos/svelte/)

## 프레임워크별 API 대조표

| 프레임워크    | 패키지                                         | 지원 버전            | 커스텀 렌더링                                                                                                                                                              | 이벤트 처리                                                                                                                                                                                                                                                                                                                         | 명령형 핸들      |
| ------------- | ---------------------------------------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| React         | `@blueheartsworkshop/elastic-timetable-react`  | React `^19.0.0`      | `renderItem`, `renderPinnedTopItem`, `renderCollapsedRange`, `renderTime`, `renderColumnHeader(cell, meta)`, `renderColumnFooter(col, meta)`                               | `onItemMove`, `onItemResize`, `onItemReorder`, `onItemMoveToPinnedTop`, `onPinnedTopItemSchedule`, `onPinnedTopItemMove`, `onCollapsedRangeToggle`, `onItemDoubleClick`, `onCellDoubleClick`, `onHeaderClick`, `onItemHover`, `onRangeSelect`, `onExternalDrop`, `onColumnResize`, `onColumnReorder`                                | `ref`            |
| Vue           | `@blueheartsworkshop/elastic-timetable-vue`    | Vue `^3.5.0`         | `#item`, `#pinned-top-item`, `#collapsed-range`, `#time`, `#column-header="{ cell, meta }"`, `#column-footer="{ column, meta }"` (`render*` props 폴백)                    | `@item-move`, `@item-resize`, `@item-reorder`, `@item-move-to-pinned-top`, `@pinned-top-item-schedule`, `@pinned-top-item-move`, `@collapsed-range-toggle`, `@item-double-click`, `@cell-double-click`, `@header-click`, `@item-hover`, `@range-select`, `@external-drop`, `@column-resize`, `@column-reorder` (또는 `:on-*` props) | `useTemplateRef` |
| Svelte        | `@blueheartsworkshop/elastic-timetable-svelte` | Svelte `^5.20.0`     | `{#snippet item}`, `{#snippet pinnedTopItem}`, `{#snippet collapsedRange}`, `{#snippet time}`, `{#snippet columnHeader(cell, meta)}`, `{#snippet columnFooter(col, meta)}` | `onItemMove`, `onItemResize`, `onItemReorder`, `onItemMoveToPinnedTop`, `onPinnedTopItemSchedule`, `onPinnedTopItemMove`, `onCollapsedRangeToggle`, `onItemDoubleClick`, `onCellDoubleClick`, `onHeaderClick`, `onItemHover`, `onRangeSelect`, `onExternalDrop`, `onColumnResize`, `onColumnReorder`                                | `bind:this`      |
| Web Component | `@blueheartsworkshop/elastic-timetable-wc`     | ESM, Custom Elements | `render*` 프로퍼티 (`string \| Node \| null`)                                                                                                                              | `on*` 프로퍼티 또는 `et-*` `CustomEvent`                                                                                                                                                                                                                                                                                            | 엘리먼트 메서드  |
| 기타 / DOM    | `@blueheartsworkshop/elastic-timetable`        | ESM / Node 22+       | 직접 렌더링 + `/dom` 컨트롤러                                                                                                                                              | 직접 콜백 연결                                                                                                                                                                                                                                                                                                                      | 직접 DOM         |

모든 패키지는 코어 유틸(`computeLayout`, `flattenColumns`, `toMinutes`, `formatMinutes`, `moveSpan`, `resizeSpan`, `applyItemReorder`, `applyPinnedTopMove`, `applyColumnResize`, `applyColumnReorder`, `groupPinnedTopItems`, `resolveBackgroundRanges`, `computeCollapsedRanges`, `computeNowIndicator`, `defaultCollapsedRangeLabel`, `defaultDragMessage`, `enMessages`, `koMessages`, `jaMessages`, `arMessages`, `resolveMessages`, `createIntlTimeAdapter`, `resolveTimeAdapter`, `defaultTimeAdapter`)을 함께 export하며, 독립된 `./styles.css`와 `./themes/astryx*.css` 파일을 포함합니다. 세 프레임워크 어댑터 모두 `activeItemId`, 카드·기간 막대·야간 연장 연동 하이라이트, 기본 `+N` `hiddenBars` 헤더 배지, 상단 고정 `pinnedTopItems` 밴드와 양방향 드래그, `backgroundRanges`, `collapseEmptyRanges`, `nowIndicator`(`"row" | "line"`), 열 고정·요약 푸터, 대화형 열 너비 리사이즈(`resizableColumns`) 및 형제 열 순서 변경(`canReorderColumn`), `role="list"` / `role="listitem"`(`aria-posinset` / `aria-setsize`), 그리고 `messages` 다국어 프리셋 prop(`arMessages` 포함)을 동일하게 지원합니다.

세 어댑터는 같은 `timeAdapter` 객체도 받습니다. React는 `timeAdapter={timeAdapter}`, Vue 3.5+는 `:time-adapter="timeAdapter"`, Svelte 5는 `{timeAdapter}`로 전달합니다. [시간 표기와 `TimeAdapter`](./api.ko.md#시간-표기와-timeadapter)를 참고하세요.

네 어댑터 모두 열 그룹 접기, 같은 `groupId`를 가진 예약 강조, `bufferBefore`·`bufferAfter` 표시, `responsive` 프리셋을 지원합니다. 빈 시간 검색용 `findAvailableSlots`와 `AvailableSlot`, `FindAvailableSlotsOptions` 타입도 각 패키지에서 가져올 수 있습니다.

## 상단 고정 항목 대조표

상단 고정 카드 옵션과 이벤트는 네 어댑터에서 모두 쓸 수 있습니다. Web Component의 항목 이벤트 `detail`은 `{ item, info }`이며, `et-pinned-top-cell-click`은 `LeafColumn`을 전달합니다.

| React                        | Vue 3.5+                        | Svelte 5                     | Web Component                                                    |
| ---------------------------- | ------------------------------- | ---------------------------- | ---------------------------------------------------------------- |
| `pinnedTopItemClassName`     | `pinnedTopItemClassName`        | `pinnedTopItemClassName`     | `pinnedTopItemClassName`                                         |
| `getPinnedTopItemText`       | `getPinnedTopItemText`          | `getPinnedTopItemText`       | `getPinnedTopItemText`                                           |
| `onPinnedTopItemClick`       | `@pinned-top-item-click`        | `onPinnedTopItemClick`       | `onPinnedTopItemClick` / `et-pinned-top-item-click`              |
| `onPinnedTopItemDoubleClick` | `@pinned-top-item-double-click` | `onPinnedTopItemDoubleClick` | `onPinnedTopItemDoubleClick` / `et-pinned-top-item-double-click` |
| `onPinnedTopCellClick`       | `@pinned-top-cell-click`        | `onPinnedTopCellClick`       | `onPinnedTopCellClick` / `et-pinned-top-cell-click`              |

## 실행 취소·다시 실행

`createScheduleHistory`는 모든 프레임워크에서 같은 저장소이며 구독 방법만 다릅니다. 세 패키지 모두 `historyKeyAction`과 `applyItemChange`도 export합니다.

| 프레임워크    | 스냅샷 읽기                                                                                  |
| ------------- | -------------------------------------------------------------------------------------------- |
| React         | `useSyncExternalStore(history.subscribe, history.getSnapshot)`                               |
| Vue 3.5+      | `shallowRef(history.getSnapshot())`를 `history.subscribe`로 갱신하고 `onScopeDispose`로 해제 |
| Svelte 5      | `$state.raw(history.getSnapshot())`를 `$effect` 안에서 구독하고 해제 함수를 반환             |
| Web Component | `history.subscribe` 안에서 `element.items = snapshot.present` 대입                           |

API와 코드 예시는 [실행 취소·다시 실행](./api.ko.md#실행-취소다시-실행-createschedulehistory)을 참고하세요.

## 멀티뷰 (아젠다·보드·월간)

네 어댑터 모두 같은 `items`와 `columns`를 `"timetable"`(기본), `"agenda"`, `"board"`, `"month"`로 렌더링합니다. `view`를 바꾸는 데 추가 import나 스타일시트는 필요 없습니다.

| 뷰          | 레이아웃                            | 빈 열      | 주요 옵션                                                                              |
| ----------- | ----------------------------------- | ---------- | -------------------------------------------------------------------------------------- |
| `timetable` | 탄력 시간 그리드                    | 표시       | 시간표의 모든 옵션                                                                     |
| `agenda`    | 리프 열별로 묶고 시간순 정렬한 목록 | 숨김       | `columns`, `start`, `end`, `nextDayColumn`, `collapsedGroupIds`, `includeEmptyColumns` |
| `board`     | 리프 열마다 카드 열 하나            | 표시       | `agenda`와 동일                                                                        |
| `month`     | 7열 달력, 4~6주                     | 사용 안 함 | `monthOptions`, `start`, `end`, 월간 날짜 클릭                                         |

### prop·속성·이벤트 이름

| React                 | Vue 3.5+                                         | Svelte 5              | Web Component                                                                       |
| --------------------- | ------------------------------------------------ | --------------------- | ----------------------------------------------------------------------------------- |
| `view`                | `view`                                           | `view`                | `view` 속성 / 프로퍼티                                                              |
| `includeEmptyColumns` | `includeEmptyColumns` (`:include-empty-columns`) | `includeEmptyColumns` | `include-empty-columns` 속성 / `includeEmptyColumns` 프로퍼티                       |
| `monthOptions`        | `monthOptions` (`:month-options`)                | `monthOptions`        | `monthOptions` 프로퍼티                                                             |
| `onMonthDayClick`     | `@month-day-click`                               | `onMonthDayClick`     | `et-month-day-click` `CustomEvent` (`detail: { day, info }`) 또는 `onMonthDayClick` |
| `onItemClick`         | `@item-click`                                    | `onItemClick`         | `et-item-click` 또는 `onItemClick`                                                  |
| `onItemDoubleClick`   | `@item-double-click`                             | `onItemDoubleClick`   | `et-item-double-click` 또는 `onItemDoubleClick`                                     |

`include-empty-columns` 속성은 있으면 켜지며, 끄려면 `"false"`를 지정합니다. 알 수 없는 `view` 속성 값은 시간표로 표시됩니다.

### `monthOptions`

| 필드              | 기본값                   | 설명                                                                     |
| ----------------- | ------------------------ | ------------------------------------------------------------------------ |
| `year`, `month`   | 추론                     | `month`는 1~12. `today`, ISO 열 ID, ISO 일정 날짜, 현재 날짜 순으로 추론 |
| `weekStartsOn`    | `0`                      | `0` = 일요일, `1` = 월요일                                               |
| `today`           | 없음                     | 강조할 `YYYY-MM-DD`. 자동으로 감지하지 않습니다                          |
| `maxVisibleItems` | `3`                      | `+N개 더보기` 버튼 전까지 하루에 보이는 일정 수. `0`이면 모두 표시       |
| `weekdayLabels`   | `messages.monthWeekdays` | 라벨 7개. `weekStartsOn`과 관계없이 일요일부터 나열                      |
| `getItemDate`     | `item.column`            | 일정의 `YYYY-MM-DD` 날짜를 반환                                          |

보이는 달력 범위 안의 날짜가 없는 일정은 월간 뷰에 표시되지 않습니다. `+N개 더보기`는 해당 날짜를 그 자리에서 펼칩니다.

### 모든 어댑터의 공통 동작

- **상호작용:** 일정 클릭·더블클릭 핸들러가 있으면 일정이 포커스 가능한 버튼이 되며, `Enter`와 `Space`는 클릭 핸들러를 호출합니다. placement 인자는 합성 값(`row`, `columnIndex`, `line`은 `0`)이므로 `column`과 `carriedOver`를 사용하세요. 월간 뷰의 `column`에는 해당 날짜의 ISO 문자열이 들어갑니다.
- **날짜 숫자:** 월간 날짜 클릭 핸들러(또는 `et-month-day-click` 리스너)가 있을 때만 버튼이 됩니다.
- **표시 옵션:** `selectedIds` 강조, `groupId` 연동 강조, `itemClassName`, `getItemText`, `timeAdapter`, `messages`(`emptyState`, `carriedOverLabel`, `moreItemsLabel`, `monthWeekdays`)가 적용됩니다.
- **야간 일정:** `nextDayColumn`을 지정하면 아젠다·보드는 이월 구간을 다음 열에도 배지와 함께 표시합니다.
- **접힌 그룹:** 아젠다·보드는 `collapsedGroupIds`를 따릅니다. Vue·Svelte·Web Component는 `defaultCollapsedGroupIds`도 반영하지만, React는 이 뷰들에서 제어형 `collapsedGroupIds`만 읽습니다.
- **시간표 전용:** 드래그, 리사이즈, 범위 선택, 선택 변경, 커스텀 렌더러(`render*`, slot, snippet), 상단 고정 항목, 배경 시간대, 가상화, `responsive`, 명령형 스크롤·포커스 메서드.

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
  { id: "a", label: "A 스튜디오" },
  { id: "b", label: "B 스튜디오" },
];
const items: Booking[] = [
  { id: "1", column: "a", date: "2026-12-10", start: "09:00", end: "09:40", title: "김 · 프로필", groupId: "vip" },
  { id: "2", column: "b", date: "2026-12-10", start: "09:30", end: "10:10", title: "박 · 가족", groupId: "vip" },
  { id: "3", column: "a", date: "2026-12-18", start: "10:00", end: "10:30", title: "최 · 가봉" },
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
  { id: "a", label: "A 스튜디오" },
  { id: "b", label: "B 스튜디오" },
];
const items: Booking[] = [
  { id: "1", column: "a", date: "2026-12-10", start: "09:00", end: "09:40", title: "김 · 프로필", groupId: "vip" },
  { id: "2", column: "b", date: "2026-12-10", start: "09:30", end: "10:10", title: "박 · 가족", groupId: "vip" },
  { id: "3", column: "a", date: "2026-12-18", start: "10:00", end: "10:30", title: "최 · 가봉" },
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
    { id: "a", label: "A 스튜디오" },
    { id: "b", label: "B 스튜디오" },
  ];
  const items: Booking[] = [
    { id: "1", column: "a", date: "2026-12-10", start: "09:00", end: "09:40", title: "김 · 프로필", groupId: "vip" },
    { id: "2", column: "b", date: "2026-12-10", start: "09:30", end: "10:10", title: "박 · 가족", groupId: "vip" },
    { id: "3", column: "a", date: "2026-12-18", start: "10:00", end: "10:30", title: "최 · 가봉" },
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
  { id: "1", column: "a", date: "2026-12-10", start: "09:00", end: "09:40", title: "김 · 프로필", groupId: "vip" },
  { id: "2", column: "b", date: "2026-12-10", start: "09:30", end: "10:10", title: "박 · 가족", groupId: "vip" },
  { id: "3", column: "a", date: "2026-12-18", start: "10:00", end: "10:30", title: "최 · 가봉" },
];

table.columns = [
  { id: "a", label: "A 스튜디오" },
  { id: "b", label: "B 스튜디오" },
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

Web Component는 각 뷰를 내부 요소에 렌더링하므로 `<elastic-timetable>`에 붙인 클래스가 뷰 루트에 복사되지 않습니다. 테마 클래스는 호스트에 붙여도 동작합니다. [멀티뷰 테마](./theming.ko.md#멀티뷰-테마)를 참고하세요.

## Vue 3.5+

### 설치

```bash
npm install @blueheartsworkshop/elastic-timetable-vue
```

### 스타일 및 테마 불러오기

```ts
import "@blueheartsworkshop/elastic-timetable-vue/styles.css";
// 선택 사항: Astryx 없이 쓰는 단독 프리셋
import "@blueheartsworkshop/elastic-timetable-vue/themes/astryx-neutral.css";
import "@blueheartsworkshop/elastic-timetable-vue/themes/astryx-matcha.css";
import "@blueheartsworkshop/elastic-timetable-vue/themes/astryx-y2k.css";
```

### 인터랙티브 예제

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
  { id: "a", label: "A 스튜디오" },
  { id: "b", label: "B 스튜디오" },
];
const items = ref<Booking[]>([
  { id: "1", column: "a", start: "09:00", end: "09:30", title: "김 · 상담", order: 1 },
  { id: "2", column: "a", start: "09:00", end: "09:10", title: "박 · 접수", order: 2 },
]);
const tableRef = useTemplateRef<ElasticTimetableHandle>("table");

const isCellDisabled = (cell: CellInfo) => cell.start < 12 * 60 + 30 && cell.end > 12 * 60;
const canDropItem = (e: ItemChangeEvent<TimetableItem>) =>
  e.start < 12 * 60 + 30 && e.end > 12 * 60 ? "점심시간" : true;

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
    { id: crypto.randomUUID(), column: event.column, start: event.start, end: event.end, title: "새 예약" },
  ];
}

function onExternalDrop(event: ExternalDropEvent) {
  const title = event.dataTransfer.getData("text/plain") || "현장 접수";
  items.value = [
    ...items.value,
    { id: crypto.randomUUID(), column: event.column, start: event.start, end: event.end, title },
  ];
}
</script>

<template>
  <button type="button" @click="tableRef?.scrollToNow({ block: 'center', behavior: 'smooth' })">
    현재 시각으로 이동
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

> **참고:** Vue 3에서 `@item-move` 같은 이벤트 리스너는 `onItemMove` prop으로 전달됩니다. 따라서 `@item-move`를 넘기지 않으면 이동 모드가 꺼지고, 상호작용 리스너가 하나도 없으면 `role="table"` 읽기 전용 표로 유지됩니다.

## Svelte 5 (Runes & Snippets)

### 설치

```bash
npm install @blueheartsworkshop/elastic-timetable-svelte
```

배포본 `dist/ElasticTimetable.svelte`는 순수 JS `<script>`로 변환되어 있어 소비자 앱에 TypeScript 전처리기가 없어도 그대로 사용할 수 있습니다.

### 스타일 및 테마 불러오기

```ts
import "@blueheartsworkshop/elastic-timetable-svelte/styles.css";
// 선택 사항: Astryx 없이 쓰는 단독 프리셋
import "@blueheartsworkshop/elastic-timetable-svelte/themes/astryx-neutral.css";
import "@blueheartsworkshop/elastic-timetable-svelte/themes/astryx-matcha.css";
import "@blueheartsworkshop/elastic-timetable-svelte/themes/astryx-y2k.css";
```

### 인터랙티브 예제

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
    { id: "a", label: "A 스튜디오" },
    { id: "b", label: "B 스튜디오" },
  ];
  let items = $state.raw<Booking[]>([
    { id: "1", column: "a", start: "09:00", end: "09:30", title: "김 · 상담", order: 1 },
    { id: "2", column: "a", start: "09:00", end: "09:10", title: "박 · 접수", order: 2 },
  ]);
  let tableRef = $state.raw<ElasticTimetableHandle | undefined>(undefined);

  const isCellDisabled = (cell: CellInfo) => cell.start < 12 * 60 + 30 && cell.end > 12 * 60;
  const canDropItem = (e: ItemChangeEvent<TimetableItem>) =>
    e.start < 12 * 60 + 30 && e.end > 12 * 60 ? "점심시간" : true;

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
      { id: crypto.randomUUID(), column: event.column, start: event.start, end: event.end, title: "새 예약" },
    ];
  }

  function onExternalDrop(event: ExternalDropEvent) {
    const title = event.dataTransfer.getData("text/plain") || "현장 접수";
    items = [
      ...items,
      { id: crypto.randomUUID(), column: event.column, start: event.start, end: event.end, title },
    ];
  }
</script>

<button type="button" onclick={() => tableRef?.scrollToNow({ block: "center", behavior: "smooth" })}>
  현재 시각으로 이동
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

> **팁:** 대용량 `items` 배열을 다룰 때는 Svelte 5의 `$state.raw`를 사용하면 깊은 Proxy 비용 없이 레이아웃 계산과 가상화가 빠르게 동작합니다.

## Web Component

`@blueheartsworkshop/elastic-timetable-wc`는 `<elastic-timetable>` 커스텀 엘리먼트를 제공합니다. 외부 런타임 의존성이 없고 코어 타입·유틸을 재수출합니다. Light DOM에 렌더링하므로 `--et-*` CSS 변수, Astryx 테마, `hidden="until-found"` 찾기가 그대로 적용되며 `axe-core`와 호환됩니다.

### 설치

```bash
npm install @blueheartsworkshop/elastic-timetable-wc
```

### 스타일 및 테마 불러오기

```ts
import "@blueheartsworkshop/elastic-timetable-wc/styles.css";
// 선택 사항: Astryx 없이 쓰는 단독 프리셋
import "@blueheartsworkshop/elastic-timetable-wc/themes/astryx-neutral.css";
import "@blueheartsworkshop/elastic-timetable-wc/themes/astryx-matcha.css";
import "@blueheartsworkshop/elastic-timetable-wc/themes/astryx-y2k.css";
```

### 엘리먼트 등록

`defineElasticTimetableElement(tagName = "elastic-timetable")`를 호출해 등록합니다. SSR·Node 환경에서도 안전하게 호출할 수 있고, 이미 등록된 경우 `false`를 반환합니다.

### 인터랙티브 예제

```html
<button type="button" id="scroll-now">현재 시각으로 이동</button>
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
  { id: "1", column: "a", start: "09:00", end: "09:30", title: "김 · 상담", order: 1 },
  { id: "2", column: "a", start: "09:00", end: "09:10", title: "박 · 접수", order: 2 },
];

// JS 프로퍼티
table.columns = [
  { id: "a", label: "A 스튜디오" },
  { id: "b", label: "B 스튜디오" },
];
table.items = items;
table.resizeEdges = "both";
table.canDropItem = (e) => (e.start < 12 * 60 + 30 && e.end > 12 * 60 ? "점심시간" : true);

// 렌더러: string | Node | null 반환
table.renderItem = ({ item }) => (item as Booking).title;

// CustomEvent: 리스너를 등록하면 해당 편집 기능이 켜집니다
const apply = (event: Event) => {
  const change = (event as CustomEvent<ItemChangeEvent<Booking>>).detail;
  items = applyItemChange(items, change);
  table.items = items;
};
table.addEventListener("et-item-move", apply);
table.addEventListener("et-item-resize", apply);

// 메서드
document.querySelector("#scroll-now")!.addEventListener("click", () => {
  table.scrollToNow({ block: "center", behavior: "smooth" });
});
```

표는 제어형이므로 `items`를 직접 바꾸지 않습니다. 새 배열을 `table.items`에 다시 대입하세요. 이벤트 대신 `table.onItemMove` 같은 콜백 프로퍼티를 쓸 수도 있습니다. 렌더러가 반환한 문자열은 `textContent`로 삽입되므로 HTML로 해석되지 않습니다.

속성·프로퍼티·이벤트 목록은 [Web Component API](./api.ko.md#web-component)를 참고하세요.

## SSR 가이드

`@blueheartsworkshop/elastic-timetable` 어댑터를 서버 렌더링할 때 스타일시트는 런타임이 없는 순수 CSS이므로 첫 페인트 전에 안전하게 import할 수 있습니다. 다만 스타일이 적용되지 않은 콘텐츠의 깜박임(FOUC)을 막고 클라이언트 상호작용이 즉시 동작하도록 하이드레이션 지시문이 필요합니다.

### Next.js App Router (`app/` 디렉터리)

상호작용이 있는 시간표 컴포넌트에는 `"use client"`를 선언해 브라우저에서 포인터·키보드 핸들러와 React 상태가 동작하도록 합니다. Next.js는 초기 HTML을 서버에서 사전 렌더링합니다.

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

스타일시트는 `app/layout.tsx` 또는 클라이언트 컴포넌트에서 import해 초기 문서에 함께 번들링합니다. `--et-color-scheme` 변수는 기본값이 `light dark`(OS 설정 따름)이므로 앱에서 라이트/다크 모드를 직접 관리한다면 `:root`에 값을 명시하세요.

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

Nuxt는 서버에서 초기 그리드 HTML을 렌더링하고 import한 스타일시트를 `<head>`에 자동 주입해 첫 페인트의 FOUC를 방지합니다.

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

SvelteKit은 Svelte 5 컴포넌트를 서버에서 사전 렌더링하고 스타일시트를 자동 주입합니다. 모바일 뷰포트에는 `responsive="snap"` 또는 `responsive="compact"`를 사용하세요.

### Astro

어댑터 컴포넌트를 사용할 때는 `.astro` 파일에 `client:load`를 지정해 브라우저에서 시간표를 하이드레이션합니다.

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

또는 `.astro`에서 웹 컴포넌트를 사용합니다. 스타일시트를 불러오고 상호작용이 필요하면 클라이언트 스크립트에서 엘리먼트를 등록하세요.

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

### 웹 컴포넌트 (`<elastic-timetable>`)

`defineElasticTimetableElement()`는 SSR 안전(`customElements`가 없으면 no-op)하며 브라우저에서 업그레이드되면 Light DOM에 렌더링합니다. 따라서 `--et-*` CSS 변수, `hidden="until-found"` 페이지 내 찾기, `axe-core` 접근성 검사가 Shadow DOM 제약 없이 그대로 동작합니다.

## 선언적 YAML 스펙

뷰, 시간 축, 중첩 열, 항목, 월간 뷰 옵션을 YAML로 한 번 정의하고 `resolveTimetableFromSpec`의 검증·정규화 결과를 모든 어댑터에 그대로 전달할 수 있습니다. 코어는 런타임 의존성이 0개이며 YAML 파서를 내장하지 않으므로 `yaml`이나 `js-yaml` 등 사용 중인 파서를 사용하세요. 전체 스키마, JSON Schema 자동 완성, `TimetableSpecError` 이슈 코드는 [선언적 YAML 스펙](./yaml-spec.ko.md)을 참고하세요.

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

## 공용 아키텍처 (`@blueheartsworkshop/elastic-timetable/dom`)

[Web Component](#web-component) 대신 Solid, Preact, Angular 또는 순수 TypeScript 어댑터를 직접 만들고 싶다면 프레임워크 무관 DOM 컨트롤러를 그대로 가져다 쓸 수 있습니다.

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

## 다중 선택·일괄 드래그 동등성

React 19·Vue 3.5+·Svelte 5 공식 어댑터 모두 제어형 다중 선택(`selectedIds`, `onSelectionChange`)과 일괄 드래그 이동(`onItemsMove`, `canDropItems`)을 동일한 단축키(`Ctrl/Cmd+A`, `Ctrl/Cmd+Space`, `Shift+Enter`, `Escape`), 수정키 클릭(`Ctrl/Cmd+클릭`, `Shift+클릭`, `Ctrl/Cmd+Shift+클릭`), 빈 셀 클릭 해제, ARIA 속성(`role="grid"`의 `aria-multiselectable="true"`, 상호작용 카드의 `aria-pressed`), CSS 클래스(`.et-card--selected`, `.et-bar--selected`, `[data-selected]`)로 지원합니다. 겹침 방지는 `canDropItems` + `findOverlappingItems`, 상태 반영은 `applyItemsMove`를 조합하세요.

Vue 3.5+에서는 `:selected-ids="selectedIds"`와 `@selection-change`, `@items-move`를, Svelte 5에서는 `{selectedIds}`, `{onSelectionChange}`, `{onItemsMove}`를 전달합니다.

각 옵션·콜백·키보드 단축키·명령형 메서드의 상세 명세는 [컴포넌트 API](./api.ko.md)를 참고하세요.
