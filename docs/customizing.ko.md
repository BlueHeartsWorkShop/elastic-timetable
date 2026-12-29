# 스타일 커스터마이징

[English](./customizing.md)

커스터마이징은 안전한 순서대로 세 단계로 나뉩니다. 요구사항을 만족하는 가장 앞 단계를 사용하세요.

| 단계                | 변경 대상                                 | 방법                                                                               |
| ------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------- |
| 1. 테마 변수        | 색, 크기, 글꼴, 모서리, 그림자, 다크 모드 | `--et-*` 커스텀 속성 ([테마와 다크 모드](./theming.ko.md))                         |
| 2. 요소 선택자      | 변수로 조절되지 않는 세부 스타일          | 아래 공개 클래스·`data-*` 속성에 CSS 작성                                          |
| 3. 클래스·렌더 prop | 일정·셀별 클래스 및 내부 마크업           | `itemClassName`, `cellClassName`, `renderItem`, `renderTime`, `renderColumnHeader` |

## YAML 또는 JSON 템플릿으로 만든 시간표 꾸미기

템플릿에서 뷰, 시간 축, 열, 항목을 지정합니다. 파일을 파싱한 뒤 `resolveTimetableFromSpec`을 호출하고, 반환된 `columns`, `items`, `view`와 `timeAxis`의 `start`, `end`, `step`을 프레임워크 어댑터에 전달합니다. 월간 뷰에는 `monthOptions`도 전달합니다.

테마는 CSS로 적용하고 스타일 prop이나 렌더러는 어댑터에서 지정합니다. 예를 들어 항목의 `meta`에 분류를 넣고 `itemClassName`으로 해당 분류의 항목에 CSS 클래스를 붙일 수 있습니다. [템플릿 형식과 검증](./api.ko.md#선언적-yamljson-시간표-템플릿-스펙)

## CSS 불러오기

스타일시트는 런타임이 없는 일반 CSS입니다. 직접 작성한 CSS보다 먼저 한 번만 불러오세요. `-react` 대신 `-vue`, `-svelte`, 또는 코어 패키지(`@blueheartsworkshop/elastic-timetable`) 경로를 써도 동일한 CSS가 로드됩니다.

```ts
// 번들러 (Vite, webpack, Next.js 등)
import "@blueheartsworkshop/elastic-timetable-react/styles.css";
import "@blueheartsworkshop/elastic-timetable-react/themes/astryx-neutral.css"; // 선택: 독립 프리셋
import "./my-timetable.css"; // 사용자 변수 및 덮어쓰기
```

```css
/* 또는 CSS에서 불러오기 */
@import "@blueheartsworkshop/elastic-timetable-react/styles.css";
@import "@blueheartsworkshop/elastic-timetable-react/themes/astryx-neutral.css";
```

`dist/` 파일을 `<link rel="stylesheet">`로 연결해도 동일합니다. 일반 CSS이므로 SSR 환경에서도 첫 페인트부터 스타일과 색상 모드가 적용되어 테마 깜빡임이 없습니다.

## 스타일 관련 Props

| Prop                 | 용도                                                                   |
| -------------------- | ---------------------------------------------------------------------- |
| `className`          | 루트 `.et` 요소에 클래스 추가 (테마 클래스, `et--dark`, 사용자 클래스) |
| `style`              | 루트 인라인 스타일 (예: `{ "--et-line-height": "1.5rem" }`)            |
| `itemClassName`      | 일정의 카드와 기간 막대에 공통 클래스 부여 (예: 유형별 색)             |
| `cellClassName`      | 본문 셀에 클래스 부여 (예: 점심시간, 휴무 시간대)                      |
| `renderItem`         | 카드 내부 내용 커스터마이징 (기본: `item.title`)                       |
| `renderTime`         | 시간 축 라벨 커스터마이징 (기본: `HH:mm`)                              |
| `renderColumnHeader` | 열 헤더 내용 커스터마이징 (기본: `cell.label`)                         |
| `renderColumnFooter` | 리프 열별 하단 고정 요약 푸터 셀 (`columnFooterLabel` 행 머리글)       |

## 공개 선택자와 속성

아래 클래스와 `data-*` 속성은 공개 API이며 메이저 버전 변경 전까지 유지됩니다.

![공개 클래스와 data-* 속성이 붙는 DOM 위치 지도](./images/customizing-selectors-ko.svg)

### 기본 구조 선택자

| 선택자                                                               | 대상 요소                                                                                                                                                                                    |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.et`                                                                | 루트 표(grid). `.et--start` / `.et--repeat`(모드), `.et--virtual` 포함                                                                                                                       |
| `.et--light`, `.et--dark`                                            | 라이트 / 다크 색상 모드 고정                                                                                                                                                                 |
| `.et-corner`                                                         | 시간 열 좌상단 코너 헤더                                                                                                                                                                     |
| `.et-header`                                                         | 열 헤더 (`.et-header--leaf` 또는 중첩 그룹 `.et-header--group`)                                                                                                                              |
| `.et-header--clickable`, `.et-header-button`                         | `onHeaderClick` 사용 시 헤더 셀 및 내부 클릭 버튼                                                                                                                                            |
| `.et-header-badge`                                                   | `maxBarLanes`로 숨겨진 기간 막대 수(`+N`)를 표시하는 기본 리프 헤더 배지                                                                                                                     |
| `.et-time`                                                           | 왼쪽 시간 축 라벨 (현재 시각 행: `.et-time--now`)                                                                                                                                            |
| `.et-cell`                                                           | 본문 셀 (현재 행: `.et-cell--now`, 비활성 셀: `.et-cell--disabled`)                                                                                                                          |
| `.et-cell-hit`                                                       | `onCellClick` / `onCellDoubleClick` 사용 시 카드 뒤 빈 영역 클릭 버튼                                                                                                                        |
| `.et-card-list`, `.et-card-item`                                     | 쌓인 카드 `role="list"` 컨테이너 및 `role="listitem"` 래퍼 (`aria-posinset` / `aria-setsize`)                                                                                                |
| `.et-card`                                                           | 일정 카드 (`onItemClick` 등 상호작용 시 `<button>`)                                                                                                                                          |
| `.et-card--linked`, `.et-card--active`                               | 호버·포커스 연동 강조 및 제어형 `activeItemId` 강조 카드                                                                                                                                     |
| `.et-card--selected`, `[data-selected]`                              | `selectedIds` 다중 선택 상태(상호작용 `<button>` 카드에만 `aria-pressed`)                                                                                                                    |
| `.et-card--continues`, `.et-card--continued`                         | `mode="repeat"`에서 다음 행으로 이어짐 / 위 행에서 이어짐                                                                                                                                    |
| `.et-bar`, `.et-bar--linked`, `.et-bar--active`, `.et-bar--selected` | 기간 막대 (`mode="start"`, 여러 행 일정) 및 연동·활성·선택 강조                                                                                                                              |
| `.et-card-buffer--before`, `.et-card-buffer--after`                  | 카드 상단·하단에 절대 positioned된 버퍼 바; 높이 `0.25rem`, `bufferBefore`/`bufferAfter`가 설정된 아이템에 렌더링됩니다                                                                      |
| `.et--snap-columns`                                                  | 스냅 프리셋: 헤더·셀·고정 셀·푸터 셀에 `scroll-snap-align: start`을 적용; `overflow-x: auto` + `scroll-snap-type: x mandatory` 활성화                                                        |
| `.et--compact-mobile`                                                | 컴팩트 모바일 프리셋: `--_et-time-width`를 3.25rem, `--_et-column-min-width`를 7.5rem, `--_et-cell-padding`를 4px, `--_et-font-size`를 0.8125rem으로 감소; 접기/핸들 버튼용 터치 타겟을 강화 |

### 편집·드래그·범위 선택 선택자

| 선택자                                                                                                   | 대상 요소 및 상태                                                     |
| -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `.et--editable`, `.et--dragging`, `.et--selecting`, `.et--external-dragging`                             | 표 상태: 편집 가능, 드래그 중, 범위 선택 중, 외부 드래그 호버 중      |
| `.et--resize`, `.et--resize-start`, `.et--resize-end`                                                    | 표 상태: 리사이즈 중 (전체 및 활성 가장자리)                          |
| `.et--drop-refused`                                                                                      | 표 상태: 현재 드롭 대상이 거부된 상태                                 |
| `.et-card--dragging`, `.et-card--armed`                                                                  | 드래그 중인 카드, 터치 길게 누르기로 집힌 카드                        |
| `.et-card--resize-both`                                                                                  | 시작·끝 양쪽 리사이즈 핸들을 모두 표시하는 카드                       |
| `.et-resize-handle`, `--start`, `--end`                                                                  | 리사이즈 핸들 및 가장자리 변형 (`.et-resize-handle--start` / `--end`) |
| `.et-drop`, `.et-drop--refused`, `.et-drop--continued`                                                   | 이동·리사이즈·외부 드롭 미리보기, 거부 상태, 자정 뒤 이월             |
| `.et-drop-label`, `.et-drop-reason`                                                                      | 드롭 미리보기 시간 라벨, 거부 사유 텍스트                             |
| `.et-drop-line`, `.et-drop-line--refused`, `.et-drop-line-label`                                         | 같은 셀 순서 재정렬 삽입선, 거부 상태, 거부 사유 라벨                 |
| `.et-select`, `.et-select--refused`, `.et-select-label`                                                  | 범위 선택(`onRangeSelect`) 미리보기, 거부 상태, 선택 시간·사유 라벨   |
| `.et-pinned-label`, `.et-pinned-cell`, `.et-pinned-card`                                                 | 상단 고정 밴드 행 머리글, 리프 셀, 항목 카드                          |
| `.et-pinned-cell--drop`, `.et-pinned-cell--drop-refused`, `.et-pinned-drop-label`                        | 상단 고정 밴드 드롭 강조, 거부 상태, 거부 사유 라벨                   |
| `.et-bg-range`, `.et-bg-range--business`, `--break`, `--blocked`, `--custom`                             | 선언적 배경 시간대 및 종류 변형 클래스 (`aria-hidden="true"`)         |
| `.et-bg-range-label`                                                                                     | 선언적 배경 시간대 내부 라벨                                          |
| `.et-time--collapsed`, `.et-collapsed-cell`, `.et-collapsed-toggle`                                      | 접힌 빈 구간·휴식 요약 행 시간 라벨, 병합 셀, 펼침 토글 버튼          |
| `.et-now-line`                                                                                           | 비례 위치 현재 시각 가로선 (`nowIndicator="line"`)                    |
| `.et-col--pinned-start`, `.et-col--pinned-end`, `.et-col--pinned-start-edge`, `.et-col--pinned-end-edge` | 고정 열 영역 및 RTL 반전 경계 그림자 클래스                           |
| `.et-header--pinned-*`, `.et-pinned-cell--pinned-*`, `.et-cell--pinned-*`, `.et-bar--pinned-*`           | 고정 열 헤더·상단 고정 셀·본문 셀·기간 막대                           |
| `.et-row--footer`, `.et-footer-label`, `.et-footer-cell`, `.et-footer-cell--pinned-*`                    | 하단 고정 요약 푸터 행·행 머리글·리프 셀                              |
| `.et--col-resizing`, `.et--col-reordering`                                                               | 표 상태: 열 너비 리사이즈 중 또는 열 헤더 순서 변경 중                |
| `.et-header--reorderable`, `.et-header--dragging`                                                        | 순서 변경 가능한 리프 열 헤더 및 현재 드래그 중인 열 헤더             |
| `.et-col-resize-handle`                                                                                  | 리프 열 끝 가장자리 리사이즈 핸들 (`role="separator"`)                |
| `.et-col-drop-line`, `.et-col-drop-line--start`, `--end`, `--refused`                                    | 열 순서 변경 삽입선 및 거부 상태                                      |

### 데이터 및 접근성 속성

| 속성                                | 부여 위치                                                               |
| ----------------------------------- | ----------------------------------------------------------------------- |
| `[data-column="<id>"]`              | 열 헤더와 본문 셀의 열 ID                                               |
| `[data-row="<index>"]`              | 시간 라벨과 본문 셀의 행 번호                                           |
| `[data-item="<id>"]`                | 카드와 기간 막대의 일정 ID                                              |
| `[data-pinned-column="<id>"]`       | 상단 고정 셀의 열 ID                                                    |
| `[data-pinned-item="<id>"]`         | 상단 고정 카드의 항목 ID (본문 `[data-item]`과 분리)                    |
| `[data-range-kind="<kind>"]`        | 배경 시간대 종류 (`business`, `break`, `blocked`, `custom`)             |
| `[data-range-id="<id>"]`            | 배경 시간대 선택적 `id`                                                 |
| `[data-collapsed-range="<s:e>"]`    | 요약 행 셀의 접힌 행 범위 키 (`rowStart:rowEnd`)                        |
| `[data-now-row="<index>"]`          | `.et-now-line`이 위치한 행 번호                                         |
| `[data-disabled]`                   | `isCellDisabled` 비활성화 셀 (`aria-disabled="true"` 동시 부여)         |
| `[data-pinned="start"\|"end"]`      | 고정 헤더·상단 고정 셀·본문 셀·푸터 셀의 고정 방향                      |
| `[data-footer-column="<id>"]`       | `.et-footer-cell`의 리프 열 ID                                          |
| `[data-et-col-resize="<id>"]`       | `.et-col-resize-handle`의 리프 열 ID                                    |
| `[data-et-col-reorder="<id>"]`      | 순서 변경 가능한 리프 `.et-header`의 열 ID                              |
| `[aria-current="time"]`             | 현재 시각 행의 시간 라벨과 본문 셀                                      |
| `[aria-posinset]`, `[aria-setsize]` | `.et-card-item`(`role="listitem"`)의 1부터 시작하는 순번과 셀 카드 총수 |

내부 전용 이름(`.et-row`, `.et-gap`, `.et-probe`, `.et-find`, `.et-sr-only`, `--_et-*`)은 예고 없이 바뀔 수 있으므로 선택자로 사용하지 마세요.

## 멀티뷰 선택자

`view="agenda"`, `"board"`, `"month"`의 클래스 계약입니다. 루트 요소에는 `.et`와 뷰 변형 클래스가 함께 붙습니다. 색과 모서리는 `--et-*` 변수로 바꾸는 방법을 먼저 검토하세요([멀티뷰 테마](./theming.ko.md#멀티뷰-테마)).

| 선택자                         | 대상 요소 및 상태                                                |
| ------------------------------ | ---------------------------------------------------------------- |
| `.et--agenda`                  | 아젠다 루트: 세로 flex 목록                                      |
| `.et-agenda-group`             | 리프 열 하나의 구역                                              |
| `.et-agenda-header`            | 그룹 헤더: 열 이름과 개수                                        |
| `.et-agenda-count`             | 헤더의 일정 개수                                                 |
| `.et-agenda-list`              | 일정 `<ul>`                                                      |
| `.et-agenda-item`              | 일정 행                                                          |
| `.et-agenda-item--interactive` | 클릭·더블클릭 핸들러가 있는 일정                                 |
| `.et-agenda-time`              | 시간 범위 라벨                                                   |
| `.et-agenda-title`             | 한 줄 말줄임 제목                                                |
| `.et-agenda-badge`             | 야간 이월 배지(아젠다·보드 공용)                                 |
| `.et-agenda-empty`             | 빈 뷰 또는 빈 열 메시지                                          |
| `.et--board`                   | 보드 루트: auto-fit 그리드                                       |
| `.et-board-column`             | 리프 열 하나                                                     |
| `.et-board-header`             | 열 이름과 개수                                                   |
| `.et-board-count`              | 헤더의 일정 개수                                                 |
| `.et-board-list`               | 카드 `<ul>`                                                      |
| `.et-board-card`               | 일정 카드                                                        |
| `.et-board-card--interactive`  | 클릭·더블클릭 핸들러가 있는 카드                                 |
| `.et-board-time`               | 시간 범위 행(배지 포함)                                          |
| `.et-board-title`              | 줄바꿈되는 제목                                                  |
| `.et-board-empty`              | 빈 뷰 또는 빈 열 메시지                                          |
| `.et--month`                   | 월간 루트                                                        |
| `.et-month-weekdays`           | 7열 요일 행                                                      |
| `.et-month-weekday`            | 요일 라벨 하나                                                   |
| `.et-month-grid`               | 7열 날짜 그리드                                                  |
| `.et-month-day`                | 날짜 칸 (`min-height: 6.25rem`)                                  |
| `.et-month-day--outside`       | 앞뒤 다른 달의 날짜                                              |
| `.et-month-day--today`         | `monthOptions.today`와 같은 날짜                                 |
| `.et-month-day-header`         | 날짜 칸의 윗줄                                                   |
| `.et-month-day-num`            | 날짜 숫자: 날짜 클릭 핸들러가 있으면 `<button>`, 없으면 `<span>` |
| `.et-month-day-list`           | 하루 일정 `<ul>`                                                 |
| `.et-month-item`               | 작은 일정 항목                                                   |
| `.et-month-item--interactive`  | 클릭·더블클릭 핸들러가 있는 일정                                 |
| `.et-month-item-time`          | 시간 범위 라벨                                                   |
| `.et-month-item-title`         | 한 줄 말줄임 제목                                                |
| `.et-month-more`               | `+N개 더보기` 버튼                                               |
| `.et-card--selected`           | `selectedIds`에 든 일정에 추가                                   |
| `.et-card--group-linked`       | 호버·포커스된 `groupId`를 공유하는 일정에 추가                   |

| 속성                                     | 부여 위치                                        |
| ---------------------------------------- | ------------------------------------------------ |
| `[data-view="agenda"\|"board"\|"month"]` | 뷰 루트                                          |
| `[data-year]`, `[data-month]`            | 월간 루트                                        |
| `[data-column="<id>"]`                   | 아젠다 그룹, 보드 열                             |
| `[data-date="YYYY-MM-DD"]`               | 월간 날짜 칸                                     |
| `[data-item-id="<id>"]`                  | 멀티뷰 일정 (시간표 카드는 `[data-item]`을 사용) |
| `[data-group-id="<id>"]`                 | `groupId`가 있는 일정                            |
| `[data-carried-over="true"]`             | 아젠다·보드의 야간 이월 일정                     |

### 멀티뷰 레시피

```css
/* <div class="my-schedule"><ElasticTimetable view="board" … /></div> */

/* 1. 보드를 항상 3열로 배치 */
.my-schedule .et--board {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

/* 2. 모든 멀티뷰의 유형별 강조 띠 (itemClassName이 "kind-vip" 반환) */
.my-schedule :is(.et-agenda-item, .et-board-card, .et-month-item).kind-vip {
  border-inline-start-color: #7048e8;
}

/* 3. 야간 이월 일정 표시 */
.my-schedule [data-carried-over="true"] {
  border-inline-start-style: dashed;
}

/* 4. 더 높은 월간 칸과 줄바꿈 제목 */
.my-schedule .et-month-day {
  min-height: 8rem;
}
.my-schedule .et-month-item-title {
  white-space: normal;
}
```

React·Vue·Svelte의 컴포넌트 클래스는 루트 `.et`에 직접 붙으므로, 위 선택자에는 상위 래퍼에 `my-schedule`을 지정하세요. Web Component는 `<elastic-timetable class="my-schedule">`도 동작합니다. `.my-schedule .et-month-day`에 `background`를 지정하면 `--outside`·`--today` 배경까지 덮어쓰므로 대신 `--et-bg`, `--et-disabled-bg`, `--et-now`를 바꾸세요.

## 선택자 덮어쓰기 원칙

기본 스타일시트는 단일 클래스 선택자만 사용합니다. 상위 래퍼 클래스를 하나 덧붙이면 import 순서와 무관하게 우선 적용됩니다.

```css
/* <div class="my-schedule"><ElasticTimetable … /></div> */
.my-schedule .et-header {
  text-align: start;
  text-transform: none;
}

.my-schedule .et-card[data-item="42"] {
  background: #fff3bf;
  border-color: #fab005;
}
```

`--et-*` 변수는 `.et` 루트에서 한 번만 읽으므로 개별 카드에 `--et-card-bg`를 지정해도 반영되지 않습니다. 특정 카드나 열 하나만 바꾸려면 위처럼 `background`, `border-color`, `color` 속성을 직접 지정하세요.

- **크기 변경은 변수로만:** 카드·셀에 `padding`, `border-width`, `height`를 직접 추가하지 말고 `--et-line-height`, `--et-cell-padding` 같은 크기 변수를 조정하세요. 가상화 높이 측정이 이 값에 의존합니다.
- **레이아웃 변수 수정 금지:** `--et-lines`, `--et-bar-lanes`, `--et-bar-lane`은 렌더러가 배치에 사용하므로 덮어쓰지 마세요.
- **포커스 표시 유지:** `.et-card`나 `.et-cell-hit`의 `outline`을 변경할 때는 `:focus-visible`에 대체 표시를 반드시 제공하세요.
- **레이아웃에 영향을 주지 않는 장식:** `box-shadow`, `background-image`, `border-color`, `border-style`, `font-*`, `letter-spacing`, `text-transform`은 자유롭게 변경할 수 있습니다.

## 스타일 레시피

![종류별 카드 색(kind-meeting, kind-consult), 3번 열 강조, repeat 점선 이어짐 적용 결과](./images/customizing-recipes-ko.png)

Storybook의 **Theming → Style recipes**에서 실시간으로 확인할 수 있습니다.

```tsx
const kindClass = (item) => `kind-${item.kind}`; // 리렌더마다 새로 만들지 않도록 컴포넌트 밖에서 정의
<ElasticTimetable itemClassName={kindClass} … />;
```

```css
/* 1. 유형별 카드·막대 색상 */
.my-schedule .et-card.kind-meeting {
  background: light-dark(#e7f5ff, #10304a);
  border-color: light-dark(#74c0fc, #1c7ed6);
  color: light-dark(#0b3d66, #d0ebff);
}
.my-schedule .et-bar.kind-meeting {
  background: light-dark(#1c7ed6, #4dabf7);
}

/* 2. 특정 열 강조 */
.my-schedule .et-header[data-column="room-3"] {
  box-shadow: inset 0 -2px 0 #7048e8;
}
.my-schedule .et-cell[data-column="room-3"] {
  background: #f3f0ff;
}

/* 3. mode="repeat" 이어지는 가장자리 점선 처리 */
.my-schedule .et-card--continues {
  border-bottom-style: dashed;
  border-end-start-radius: 0;
  border-end-end-radius: 0;
}
.my-schedule .et-card--continued {
  border-top-style: dashed;
  border-start-start-radius: 0;
  border-start-end-radius: 0;
}
```

### 모션 속도

```css
/* 느리고 차분한 모션 */
.my-schedule {
  --et-motion-duration: 240ms;
  --et-motion-fast: 160ms;
  --et-motion-enter-duration: 320ms;
}

/* 모션 끄기 */
.my-schedule.no-motion {
  --et-motion-duration: 0ms;
  --et-motion-fast: 0ms;
  --et-motion-enter-duration: 0ms;
}
```

모션 감소를 선호하는 사용자를 위해 따로 설정할 필요는 없습니다. 이동·스케일은 이미 `prefers-reduced-motion: no-preference`에서만 동작합니다. 이징을 포함한 전체 모션 변수는 [모션](./theming.ko.md#모션)을 참고하세요.

## `@layer` 및 Tailwind 연동

기본 스타일시트는 cascade layer 안에 들어 있지 않습니다. `@layer` 밖의 규칙은 명시도와 관계없이 모든 `@layer` 내부 규칙보다 우선하므로, Tailwind v4처럼 유틸리티가 `@layer utilities`에 있는 프로젝트에서는 표 스타일을 앞선 레이어로 불러오세요.

```css
@layer elastic-timetable, base, components, utilities;
@import "@blueheartsworkshop/elastic-timetable-react/styles.css" layer(elastic-timetable);
```

커스텀 속성(`--et-*`)은 레이어 영향을 받지 않으므로 Tailwind의 임의 속성(arbitrary property) 문법으로 바로 지정할 수 있습니다.

```tsx
<ElasticTimetable className="[--et-card-bg:var(--color-amber-100)] [--et-line-height:1.5rem]" … />
```

## CSS Modules 및 CSS-in-JS

`--et-*` 변수는 일반 상속 속성이므로 모듈 클래스나 styled 컴포넌트에서 선언해도 표에 전달됩니다. 내부 클래스 선택자는 CSS Modules에서 `:global(...)`로 감싸세요.

```css
/* Schedule.module.css */
.schedule {
  --et-card-bg: #fff3bf;
}
.schedule :global(.et-card--continues) {
  border-bottom-style: dashed;
}
```

```tsx
const Schedule = styled.div`
  --et-card-bg: #fff3bf;
  .et-header {
    text-align: start;
  }
`;
```

## Windows 고대비 모드

`forced-colors: active` 환경에서는 브라우저가 색상을 시스템 색으로 대체하고 그림자를 제거합니다. 기본 스타일시트는 이때 카드·막대·현재 행에 실제 테두리를 그려 구분을 유지합니다. `@media (prefers-contrast: more)`에서는 구분선·카드 테두리·3px 포커스 링을 강화하며, 포커스된 셀과 카드에는 고정 헤더·고정 열·푸터에 가리지 않도록 자동 sticky 대응 `scroll-margin`을 적용합니다(WCAG 2.2 Focus Not Obscured). 상태 정보를 색만으로 전달하지 말고 아이콘·텍스트·모양을 함께 제공하세요.
