# @blueheartsworkshop/elastic-timetable

[웹사이트와 문서](https://blueheartsworkshop.github.io/elastic-timetable/ko/) · [Core API](https://blueheartsworkshop.github.io/elastic-timetable/ko/docs/api#코어-직접-쓰기) · [English](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/packages/core/README.md)

`elastic-timetable`의 레이아웃 엔진입니다. 프레임워크와 외부 의존성이 없으며, 고정 간격 시간 행에 일정이 여러 개 몰리면 모든 열에서 해당 행의 줄 수를 함께 늘려 순서대로 쌓습니다.

레이아웃 계산·프레임워크 무관 DOM 컨트롤러(`./dom`)·공용 스타일시트(`./styles.css`, `./themes/*.css`)를 제공합니다. 바로 쓸 수 있는 컴포넌트가 필요하면 [`@blueheartsworkshop/elastic-timetable-react`](https://www.npmjs.com/package/@blueheartsworkshop/elastic-timetable-react), [`@blueheartsworkshop/elastic-timetable-vue`](https://www.npmjs.com/package/@blueheartsworkshop/elastic-timetable-vue), [`@blueheartsworkshop/elastic-timetable-svelte`](https://www.npmjs.com/package/@blueheartsworkshop/elastic-timetable-svelte)를 사용하세요.

> **상태:** 초기 개발 단계(v0.x)로 API가 변경될 수 있습니다.

## 설치

```bash
npm install @blueheartsworkshop/elastic-timetable
```

ESM 전용이며 TypeScript 타입이 포함되어 있습니다.

## 사용법

```ts
import { computeLayout } from "@blueheartsworkshop/elastic-timetable";

const columns = [
  { id: "a", label: "A실" },
  { id: "b", label: "B실" },
];

const items = [
  { id: "1", column: "a", start: "09:00", end: "09:30", title: "김 · 피팅", order: 1 },
  { id: "2", column: "a", start: "09:00", end: "09:10", title: "박 · 준비", order: 2 },
  { id: "3", column: "b", start: "09:10", end: "09:20", title: "이 · 검토" },
];

const layout = computeLayout(items, columns, {
  start: "09:00",
  end: "18:00",
  step: 10,
  mode: "start",
  maxBarLanes: 3,
});

layout.rows; // [{ index, start, end, lines }] (lines = 카드 단위 행 높이)
layout.placements; // 카드 { row, line, columnIndex, ... } 및 막대 { rowStart, rowEnd, lane, ... }
layout.hiddenBars; // maxBarLanes 제한으로 열별 생략된 막대 수
layout.skipped; // 범위 밖이거나 존재하지 않는 열의 일정
```

계산 결과는 React 18, Angular, Solid, 순수 DOM·Canvas 등 어떤 UI 계층에도 연결할 수 있습니다.

- **시간 입력:** 숫자 분, `"HH:mm"`, ISO 문자열, `Date`, `Temporal`, dayjs/Moment 객체
- **쌓기 순서:** 셀 안의 일정은 `order` 오름차순, 동률 시 입력 순서를 따릅니다.
- **`mode`:** `"start"`는 시작 행 카드와 걸친 행의 기간 막대를, `"repeat"`는 걸친 모든 행의 카드를 배치합니다.
- **중첩 열 및 열 너비:** `children`으로 다단 열(예: 날짜 × 방)을 구성하고 리프 열마다 `width`/`minWidth`를 지정할 수 있습니다.

정확한 규칙(`R1`–`V12`)은 [레이아웃 동작 명세](https://blueheartsworkshop.github.io/elastic-timetable/ko/docs/behavior)를 참고하세요.

## 멀티뷰

`computeMonthGrid(items, columns?, options?)`는 렌더러에서 사용할 7열 달력의 `weeks`와 배치에서 제외된 항목을 반환합니다. 기본 날짜는 `item.column`의 ISO 날짜(`YYYY-MM-DD`)이며 `getItemDate`로 바꿀 수 있습니다.

어댑터 패키지에서는 `view`를 `timetable`(기본값), `agenda`(열별 목록), `board`(열별 카드), `month`(월간 달력)로 설정합니다. 달력은 `monthOptions`로 구성하며, 기본적으로 `item.column`의 ISO 날짜(`YYYY-MM-DD`)를 기준으로 일정을 묶습니다. `onMonthDayClick(day, info)` 콜백을 전달하면 날짜 번호를 버튼으로 표시합니다.

```ts
import { computeMonthGrid } from "@blueheartsworkshop/elastic-timetable";

const { weeks } = computeMonthGrid([{ id: "session", column: "2026-12-10", start: "09:00", end: "09:30" }], [], {
  year: 2026,
  month: 12,
  weekStartsOn: 1,
});
```

## 링크

- [프로젝트 README](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/README.ko.md)
- [변경 기록](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/CHANGELOG.ko.md)
- [저장소와 이슈](https://github.com/BlueHeartsWorkShop/elastic-timetable)

## 라이선스

MIT
