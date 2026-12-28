# Elastic Timetable Web Component

[English](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/packages/wc/README.md)

`@blueheartsworkshop/elastic-timetable-wc`는 같은 시간대에 예약이 몰리면 행을 늘려 카드를 쌓는 프레임워크 독립형 시간표입니다.

```js
import { defineElasticTimetableElement } from "@blueheartsworkshop/elastic-timetable-wc";
import "@blueheartsworkshop/elastic-timetable-wc/styles.css";

defineElasticTimetableElement();

const timetable = document.createElement("elastic-timetable");
Object.assign(timetable, {
  start: "09:00",
  end: "17:00",
  step: 15,
  columns: [{ id: "studio", label: "스튜디오" }],
  items: [{ id: "session", column: "studio", start: "09:00", end: "09:30" }],
});
timetable.addEventListener("et-item-move", ({ detail }) => {
  console.log(detail);
});
document.body.append(timetable);
```

HTML 속성으로 지정할 수 있는 옵션은 다음과 같습니다.

- 시간 및 레이아웃 — `start`, `end`, `step`, `mode`, `min-lines`, `max-bar-lanes`, `now`, `now-indicator`, `responsive`
- 가상화 및 검색 — `virtualize`, `virtualize-threshold`, `find-in-page`
- 라벨 및 열 — `pinned-top-label`, `column-footer-label`, `time-column-label`, `resizable-columns`, `collapse-empty-ranges`, `collapsed-group-ids`, `default-collapsed-group-ids`

엘리먼트는 `dir`과 `aria-label`의 변경도 감지합니다. 두 그룹 ID 속성에는 쉼표로 구분한 목록을 지정할 수 있습니다.
`resizeEdges`, 데이터 배열, 렌더러, 가드 등 그 밖의 옵션은 JavaScript 프로퍼티로 지정합니다.
렌더러는 문자열, DOM 노드 또는 `null`을 반환합니다. 편집 이벤트는 변경 제안을 전달합니다.
변경을 적용하려면 `items`, `columns`, `selectedIds`를 갱신하고, 기존 데이터를 제자리에서 수정한 경우에는 `refresh()`를 호출하세요.

이벤트 기반 기능을 활성화하려면 해당 콜백 프로퍼티를 설정하거나 `<elastic-timetable>`에 리스너를 직접 등록하세요.
상위 요소에서 이벤트를 위임받으려면 먼저 이 방식으로 기능을 활성화해야 합니다. 활성화된 기능의 커스텀 이벤트는 버블링을 통해 상위 요소에도 전달됩니다.

## 멀티뷰

`view`는 `timetable`(기본값), `agenda`, `board`, `month`를 지원합니다. 월간 뷰는 `monthOptions`로 설정하며, 기본적으로 `item.column`의 ISO 날짜(`YYYY-MM-DD`)로 일정을 묶습니다. 날짜 버튼을 사용하려면 기존 `timetable` 요소에 `onMonthDayClick(day, info)`를 설정하거나 `et-month-day-click`을 직접 수신합니다. 이벤트의 `detail`은 `{ day, info }`입니다.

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

### 서브 섹션: 뷰 옵션

- **`view="timetable"`** (기본값) — 행이 탄력적으로 늘어나는 표준 시간표 그리드
- **`view="agenda"`** — 열별로 정리된 목록 뷰, `includeEmptyColumns` 옵션으로 빈 열 표시/숨기기 가능
- **`view="board"`** — 열 카드 레이아웃, `includeEmptyColumns` 옵션으로 빈 열 표시/숨기기 가능
- **`view="month"`** — 월간 캘린더 뷰, `item.column`의 ISO 날짜(`YYYY-MM-DD`)로 일정을 묶으며 `onMonthDayClick`으로 인터랙티브한 날짜 버튼 제공

## 상단 고정 항목 옵션

- `pinnedTopItemClassName(item)`은 상단 고정 카드에 추가할 CSS 클래스를 반환합니다.
- `getPinnedTopItemText(item)`은 상단 고정 카드를 드래그할 때 읽어 줄 라벨을 반환합니다. 기본값은 문자열 `title` 또는 `id`입니다. 화면에 표시되는 카드 내용은 `renderPinnedTopItem`으로 지정합니다.

| 콜백 프로퍼티                            | 커스텀 이벤트                     | `event.detail`   |
| ---------------------------------------- | --------------------------------- | ---------------- |
| `onPinnedTopItemClick(item, info)`       | `et-pinned-top-item-click`        | `{ item, info }` |
| `onPinnedTopItemDoubleClick(item, info)` | `et-pinned-top-item-double-click` | `{ item, info }` |
| `onPinnedTopCellClick(column)`           | `et-pinned-top-cell-click`        | `LeafColumn`     |

## 스타일 및 등록

엘리먼트는 Light DOM에 렌더링됩니다. 엘리먼트 또는 상위 요소에 `--et-*` 변수를 지정하고,
`@blueheartsworkshop/elastic-timetable-wc/themes/`에서 Astryx 프리셋을 가져오면 코어 스타일시트와 같은 방식으로 테마를 적용할 수 있습니다.
Node에서도 패키지를 안전하게 가져올 수 있습니다. 브라우저에서는 `defineElasticTimetableElement()`로 엘리먼트를 등록하세요.
