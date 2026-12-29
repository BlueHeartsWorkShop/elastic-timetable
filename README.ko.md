# elastic-timetable

[![npm](https://img.shields.io/npm/v/@blueheartsworkshop/elastic-timetable-react?label=npm)](https://www.npmjs.com/package/@blueheartsworkshop/elastic-timetable-react)
[![npm downloads](https://img.shields.io/npm/dm/@blueheartsworkshop/elastic-timetable?label=downloads)](https://www.npmjs.com/package/@blueheartsworkshop/elastic-timetable)
[![CI](https://github.com/BlueHeartsWorkShop/elastic-timetable/actions/workflows/ci.yml/badge.svg)](https://github.com/BlueHeartsWorkShop/elastic-timetable/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/LICENSE)

**v0.10.1** — React, Vue, Svelte, Web Component에서 기존 시간표에 아젠다·보드·월간 뷰가 추가되었습니다. 코어는 `computeMonthGrid`를 제공하며, 멀티뷰 메시지는 영어·한국어·일본어·아랍어를 지원합니다. [변경 기록](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/CHANGELOG.ko.md)

### 멀티뷰

`view`는 `timetable`(기본값), `agenda`(열별 목록), `board`(열별 카드), `month`(월간 달력)를 선택할 수 있습니다. 달력을 구성하려면 `monthOptions`를 사용합니다. 기본적으로 월간 뷰는 `item.column`의 ISO 날짜(`YYYY-MM-DD`)로 일정을 묶습니다. 날짜 번호를 버튼으로 표시하려면 콜백 `onMonthDayClick(day, info)`를 전달합니다.

```tsx
// 시간표 (기본값)
<ElasticTimetable items={items} columns={columns} start="09:00" end="18:00" step={10} />

// 아젠다 — 열별 그룹된 목록
<ElasticTimetable view="agenda" items={items} columns={columns} start="09:00" end="18:00" step={10} />

// 보드 — 열 카드 레이아웃
<ElasticTimetable view="board" items={items} columns={columns} start="09:00" end="18:00" step={10} />

// 월간 달력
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

자세한 옵션과 어댑터별 사용법은 [API](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/api.ko.md)와 [프레임워크 가이드](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/frameworks.ko.md)를 참고하세요. 영문 문서는 [API](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/api.md)와 [프레임워크 가이드](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/frameworks.md)에서 볼 수 있습니다.

**v0.8.1** — 접힌 그룹, 빈 시간 검색, 내보내기 안전성, 접근성 수정. Svelte는 `^5.20.0`이 필요합니다.

**v0.8.0** — 버퍼 전/후 여 padding, groupId 연결 하이라이트, 접을 수 있는 열 그룹, 반응형 스냅/컴팩트 프리셋, `findAvailableSlots`, ICS/CSV 내보내기.

같은 방, 같은 시각에 짧은 예약이 몰리는 예약 화면용 **React 19 · Vue 3.5+ · Svelte 5** 시간표입니다. 시간 행 간격은 고정이고, 한 행에 예약이 여러 개 몰리면 그 행이 모든 열에서 함께 높아지며 카드는 순서대로 쌓입니다. 카드가 가로로 좁아지거나 서로 가려지지 않습니다.

**[웹사이트와 React 데모](https://blueheartsworkshop.github.io/elastic-timetable/ko/)** ·
[Vue 3 데모](https://blueheartsworkshop.github.io/elastic-timetable/demos/vue/) ·
[Svelte 5 데모](https://blueheartsworkshop.github.io/elastic-timetable/demos/svelte/) ·
[문서](https://blueheartsworkshop.github.io/elastic-timetable/ko/docs/api) ·
[Storybook](https://blueheartsworkshop.github.io/elastic-timetable/storybook/) ·
[English](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/README.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/BlueHeartsWorkShop/elastic-timetable/main/docs/images/timetable-ko-dark.png">
  <img alt="방 세 개의 시간표. A 스튜디오에 09:00 예약이 세 개라서 세 방 모두 09:00 행이 세 줄 높이이고 긴 예약은 걸친 행 옆에 막대로 표시됩니다." src="https://raw.githubusercontent.com/BlueHeartsWorkShop/elastic-timetable/main/docs/images/timetable-ko-light.png">
</picture>

A 스튜디오의 09:00 예약이 세 개라서 09:00 행은 모든 방에서 세 줄 높이로 맞춰집니다. 일반 캘린더라면 세 예약을 좁은 칸으로 나눠 나란히 배치했을 상황입니다.

> **상태:** 초기 개발 단계(v0.x)로 API가 변경될 수 있습니다. 변경 이력은 [CHANGELOG.ko.md](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/CHANGELOG.ko.md)를 참고하세요.

## 빠른 시작

```bash
npm install @blueheartsworkshop/elastic-timetable-react   # React 19
npm install @blueheartsworkshop/elastic-timetable-vue     # Vue 3.5+
npm install @blueheartsworkshop/elastic-timetable-svelte  # Svelte 5
npm install @blueheartsworkshop/elastic-timetable-wc      # Web Component
```

```tsx
import { ElasticTimetable } from "@blueheartsworkshop/elastic-timetable-react";
import "@blueheartsworkshop/elastic-timetable-react/styles.css";

const columns = [
  { id: "a", label: "A실" },
  { id: "b", label: "B실" },
];

const items = [
  { id: "1", column: "a", start: "09:00", end: "09:30", title: "김 · 피팅", order: 1 },
  { id: "2", column: "a", start: "09:00", end: "09:10", title: "박 · 준비", order: 2 },
  { id: "3", column: "b", start: "09:10", end: "09:20", title: "이 · 검토" },
];

export function Schedule() {
  return <ElasticTimetable items={items} columns={columns} start="09:00" end="18:00" step={10} />;
}
```

ESM 전용이며 TypeScript 타입이 포함되어 있습니다. Vue 3.5+와 Svelte 5 사용법은 [프레임워크 가이드](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/frameworks.ko.md), 전체 props·키보드·스크린리더·큰 표 가상화는 [React 컴포넌트 API](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/api.ko.md)를 참고하세요.

### 선언적 YAML 스펙

시간표를 YAML/JSON 템플릿으로 선언하고 렌더링 전에 검증할 수 있습니다. 스펙을 `columns`, `items`(`columnId` → `column` 변환), `timeAxis`(`step` 변환), `view`, `locale`, `monthOptions`로 정규화해 `computeLayout`과 모든 프레임워크 어댑터에서 바로 사용합니다:

```yaml
version: 1
view: timetable # timetable | agenda | board | month
locale: ko-KR
timeAxis:
  start: "09:00"
  end: "18:00"
  stepMinutes: 10
columns:
  - id: mon
    label: 월요일
    children:
      - id: mon-a
        label: A실
      - id: mon-b
        label: B실
items:
  - id: b1
    columnId: mon-a
    start: "09:00"
    end: "09:30"
    title: 김 · 피팅
```

```tsx
import scheduleYaml from "./schedule.yaml?raw";
import { ElasticTimetable } from "@blueheartsworkshop/elastic-timetable-react";
import "@blueheartsworkshop/elastic-timetable-react/styles.css";

<ElasticTimetable spec={scheduleYaml} />;
```

코어에 제로 의존성 YAML 파서(`parseTimetableYaml`)가 기본 내장되어 있어 별도 패키지 설치 없이 YAML 문자열을 `spec`, `validateTimetableSpec`, `resolveTimetableFromSpec`에 그대로 전달할 수 있습니다. 명시적 props는 항상 스펙의 값을 덮어씁니다. JSON Schema Draft 2020-12 문서 [`packages/core/schema/timetable-spec.schema.json`](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/packages/core/schema/timetable-spec.schema.json)가 허용 키를 정의하며 에디터 자동 완성에 사용할 수 있습니다. 검증은 알 수 없는 키, 중복 열/항목 ID, 리프가 아닌 열을 참조하는 항목, 잘못된 `view`·`timeAxis`, 프로토타입 오염 키를 거부합니다.

### 멀티뷰

빠른 시작 예제의 React 컴포넌트에 `view="agenda"`를 추가합니다.

```tsx
<ElasticTimetable view="agenda" items={items} columns={columns} start="09:00" end="18:00" step={10} />;
```

자세한 옵션과 어댑터별 사용법은 [API](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/api.ko.md)와 [프레임워크 가이드](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/frameworks.ko.md)를 참고하세요. 영문 문서는 [API](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/api.md)와 [프레임워크 가이드](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/frameworks.md)에서 볼 수 있습니다.

### Web Component

프레임워크 없이 쓰거나 Angular·Solid 같은 다른 환경에 붙일 때는 `@blueheartsworkshop/elastic-timetable-wc`의 `<elastic-timetable>` 커스텀 엘리먼트를 사용합니다. 시간축은 HTML 속성으로, 데이터는 JS 프로퍼티로 전달합니다. 상세 사용법은 [프레임워크 가이드](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/frameworks.ko.md#web-component)를 참고하세요.

```html
<elastic-timetable start="09:00" end="18:00" step="10"></elastic-timetable>
```

```ts
import { defineElasticTimetableElement, type ElasticTimetableElement } from "@blueheartsworkshop/elastic-timetable-wc";
import "@blueheartsworkshop/elastic-timetable-wc/styles.css";

defineElasticTimetableElement();

const table = document.querySelector<ElasticTimetableElement>("elastic-timetable")!;
table.columns = [
  { id: "a", label: "A실" },
  { id: "b", label: "B실" },
];
table.items = [
  { id: "1", column: "a", start: "09:00", end: "09:30", title: "김 · 피팅", order: 1 },
  { id: "2", column: "a", start: "09:00", end: "09:10", title: "박 · 준비", order: 2 },
];
```

## 핵심 기능

병원·스튜디오·미용실처럼 같은 자원에 짧은 예약이 몰리는 접수 화면의 요구사항을 처리합니다. 각 동작은 [레이아웃 동작 명세](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/behavior.ko.md)에 번호 붙은 규칙(`R1`–`V12`)과 테스트·스토리로 연결되어 있습니다.

- **멀티뷰** — `view`로 시간표(`timetable`), 열별 목록(`agenda`), 열별 카드 보드(`board`), 월간 달력(`month`)을 선택합니다.
- **탄력적 행 높이:** 바쁜 행은 모든 열에서 함께 늘어나 빈 방도 시각선이 맞습니다.
- **전폭 스택과 순서 제어:** 같은 셀의 카드는 겹치거나 좁아지지 않고 `order` 순(동률 시 입력 순)으로 쌓입니다.
- **행 단위 배치와 다행 모드:** `09:07`은 `09:00` 행에 들어가고 `09:10` 종료는 다음 행을 차지하지 않습니다. 긴 일정은 `mode="start"`(카드 + `maxBarLanes` 제한 막대) 또는 `mode="repeat"`(행마다 카드 반복)로 표시합니다.
- **중첩 열·열 너비·자정 넘김:** 날짜 × 방 중첩 열, 열별 `width`/`minWidth`, `22:00–02:00` 야간 시간축과 다음 날 열 이월을 지원합니다.
- **편집 인터랙션과 예약판 UX(v0.3.0–v0.5.0):** 포인터·터치 길게 누르기·키보드 이동(`onItemMove`), 시작/끝 양쪽 리사이즈(`onItemResize`, `resizeEdges`), 같은 셀 `order` 드래그·키보드 재정렬(`onItemReorder`), 카드↔막대 연동 강조(`activeItemId`)·세부 콜백, 상단 고정 대기열 밴드(`pinnedTopItems`)·양방향 드래그, 선언적 `backgroundRanges`, `collapseEmptyRanges`, `nowIndicator="line"`, 거부 사유(`.et-drop-reason`), `isCellDisabled`, 빈 셀 범위 선택(`onRangeSelect`), HTML5 외부 드롭(`onExternalDrop`), `ref` 명령형 스크롤을 제공합니다.
- **접근성·RTL·인쇄·대규모 표:** `role="grid"` roving tabindex, `aria-current="time"`, `dir="rtl"` 반전, `@media print` 스타일, `prefers-contrast: more`, `forced-colors`, sticky 안전 포커스 스크롤을 `axe-core`로 검증하며, 1,500셀 이상에서는 2D CSS Grid 가상화와 `hidden="until-found"` `Ctrl+F` 찾기를 자동 적용합니다.
- **엄격한 입력 검증:** 잘못된 시각, 중복 `id`, `NaN` `order`는 오류를 던져 잘못된 시간표 렌더링을 막습니다.
- **시간 현지화** — React, Vue, Svelte에서 `timeAdapter`로 시간 포맷과 파싱을 바꾸고 `arMessages`로 아랍어 라벨과 키보드 안내를 표시할 수 있습니다. [API 문서](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/api.ko.md#시간-표기와-timeadapter)

시간 입력은 분, `"HH:mm"`, ISO 문자열, `Date`, `Temporal`, dayjs/Moment 객체를 모두 허용합니다.

- **예약 표시와 빈 시간 검색** — 열 그룹 접기, 연결 예약 강조, 준비·정리 시간 표시, 모바일 스냅·압축 프리셋 및 `findAvailableSlots`를 네 어댑터에서 지원합니다.
- **UI 없는 코어 헬퍼** — `createIntervalIndex`는 정적 무의존성 인덱스로 열별 겹침을 조회하고([API](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/api.ko.md#createintervalindex-api)), `createTemporalTimeAdapter` / `temporalToMinutes`는 `Temporal.PlainTime` 값을 포맷·변환하며 `Intl`로 대체할 수 있고([API](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/api.ko.md#temporal-createtemporaltimeadapter-temporaltominutes)), `computeAgenda`는 같은 항목·열로 열별 아젠다 목록을 만듭니다([API](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/api.ko.md#computeagenda-api)).

## 테마

스타일은 순수 CSS이며 `--et-*` 변수로 조정합니다. 라이트·다크 모드를 지원하고 [Astryx](https://github.com/facebook/astryx) 기반 브리지(`themes/astryx.css`)와 독립 프리셋 3종(`neutral`, `matcha`, `y2k`)을 함께 제공합니다.

<img alt="같은 시간표를 Astryx Neutral, Matcha, Y2K 테마로 그린 모습" src="https://raw.githubusercontent.com/BlueHeartsWorkShop/elastic-timetable/main/docs/images/themes.png">

```css
.my-schedule {
  --et-line-height: 1.5rem;
  --et-card-bg: light-dark(#fff3bf, #3d2e00);
  --et-bar: #f59f00;
}
```

전체 변수 목록은 [테마와 다크 모드](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/theming.ko.md), 선택자 덮어쓰기와 `@layer`·Tailwind·CSS Modules 연동은 [스타일 커스터마이징](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/customizing.ko.md)을 참고하세요.

## 패키지

| 패키지                                                                                                                              | 설명                                                               |
| ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| [`@blueheartsworkshop/elastic-timetable-react`](https://github.com/BlueHeartsWorkShop/elastic-timetable/tree/main/packages/react)   | React 19 컴포넌트와 기본 스타일 (코어 재내보내기 포함)             |
| [`@blueheartsworkshop/elastic-timetable-vue`](https://github.com/BlueHeartsWorkShop/elastic-timetable/tree/main/packages/vue)       | Vue 3.5+ Composition API 컴포넌트와 scoped slots (코어 재내보내기) |
| [`@blueheartsworkshop/elastic-timetable-svelte`](https://github.com/BlueHeartsWorkShop/elastic-timetable/tree/main/packages/svelte) | Svelte 5 Runes·Snippets 컴포넌트와 기본 스타일 (코어 재내보내기)   |
| [`@blueheartsworkshop/elastic-timetable-wc`](https://github.com/BlueHeartsWorkShop/elastic-timetable/tree/main/packages/wc)         | `<elastic-timetable>` 커스텀 엘리먼트와 스타일 (코어 재내보내기)   |
| [`@blueheartsworkshop/elastic-timetable`](https://github.com/BlueHeartsWorkShop/elastic-timetable/tree/main/packages/core)          | 프레임워크·외부 의존성이 없는 레이아웃 엔진, DOM 컨트롤러, CSS     |

다섯 패키지는 항상 동일한 버전으로 함께 npm에 배포합니다: [react](https://www.npmjs.com/package/@blueheartsworkshop/elastic-timetable-react), [vue](https://www.npmjs.com/package/@blueheartsworkshop/elastic-timetable-vue), [svelte](https://www.npmjs.com/package/@blueheartsworkshop/elastic-timetable-svelte), [wc](https://www.npmjs.com/package/@blueheartsworkshop/elastic-timetable-wc), [core](https://www.npmjs.com/package/@blueheartsworkshop/elastic-timetable). 라이브 데모는 [React/랜딩](https://blueheartsworkshop.github.io/elastic-timetable/ko/), [Vue 3](https://blueheartsworkshop.github.io/elastic-timetable/demos/vue/), [Svelte 5](https://blueheartsworkshop.github.io/elastic-timetable/demos/svelte/)에서 바로 확인할 수 있으며, React 18이나 순수 DOM/Canvas에서는 코어와 `./dom` 컨트롤러를 직접 쓸 수 있습니다([프레임워크 가이드](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/frameworks.ko.md)).

## 문서

| 문서                                                                                                            | 설명                                                      |
| --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| [React 컴포넌트 API](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/api.ko.md)          | Props, 키보드·스크린리더, 이동·리사이즈, 코어 API         |
| [프레임워크 가이드](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/frameworks.ko.md)    | React · Vue · Svelte · Web Component 가이드               |
| [레이아웃 동작 명세](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/behavior.ko.md)     | 테스트·스토리와 연결된 레이아웃 규칙 명세 (`R1`–`V12`)    |
| [테마와 다크 모드](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/theming.ko.md)        | `--et-*` CSS 변수, 라이트/다크 모드, Astryx 테마          |
| [스타일 커스터마이징](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/customizing.ko.md) | 공개 선택자, 스타일 레시피, `@layer`·Tailwind·CSS Modules |
| [렌더링 성능](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/performance.ko.md)         | CSS Grid 벤치마크와 2D 가상화·`Ctrl+F` 동작 원리          |
| [라이브러리 비교](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/comparison.ko.md)      | 주요 캘린더 라이브러리 비교와 프레임워크 선택 가이드      |
| [Storybook](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/storybook.ko.md)             | 규칙·쇼케이스 스토리 구성과 CI 실제 브라우저 검증         |
| [배포하기](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/docs/releasing.ko.md)              | npm 5패키지 동시 배포 절차와 GitHub Pages 자동 배포       |

웹사이트: [blueheartsworkshop.github.io/elastic-timetable/ko](https://blueheartsworkshop.github.io/elastic-timetable/ko/)

## 개발

Node 22 이상과 `pnpm`이 필요합니다.

```bash
pnpm install
pnpm dev                # React 데모 앱 (라이브러리 소스 핫 리로드)
pnpm dev:vue            # Vue 3 데모 앱
pnpm dev:svelte         # Svelte 5 데모 앱
pnpm storybook          # 규칙·쇼케이스·큰 표 스토리 확인
pnpm --filter site dev  # 웹사이트 (랜딩 페이지와 문서)
pnpm test               # 단위 테스트(Vitest) + 브라우저 테스트(Playwright Chromium)
pnpm test:bdd           # vitest-cucumber BDD 스펙 실행
pnpm test:coverage      # 커버리지 기준 포함 테스트 (vitest.config.ts)
pnpm test:mutation      # Stryker 변이 테스트
pnpm typecheck
pnpm lint               # Biome 검사
pnpm docs:media         # 문서용 PNG/GIF/SVG 시각 자산 재생성
pnpm build              # 패키지 빌드
pnpm check:packages     # tarball publint / are-the-types-wrong 검증
pnpm check:release      # 패키지 버전 일치 및 CHANGELOG 확인
```

CI는 Storybook 실제 브라우저 검사(전체 스토리 렌더링, 가상화, 페이지 내 찾기)와 Stryker 변이 테스트까지 함께 실행합니다.

## 로드맵

- [x] 탄력적 행 높이, 쌓기 순서, 두 가지 다행 모드를 갖춘 레이아웃 엔진
- [x] 중첩 열, 현재 시각 강조, 접근 가능한 클릭·키보드 이동(`role="grid"`)을 갖춘 React · Vue · Svelte 렌더러
- [x] 문서 사이트(한·영) 및 시각 자료
- [x] npm 배포 (`0.1.0`, `0.2.0`, `0.2.1`, `0.3.0`, `0.4.0`; `0.5.0` 배포 준비 완료)
- [x] 포인터·터치·키보드 이동, 양쪽 가장자리 리사이즈, 거부 사유, 범위 선택, 외부 드롭
- [x] 진행 막대 레인 수 제한(`maxBarLanes`), RTL, 인쇄 스타일
- [x] 공식 Vue 3.5+(`@blueheartsworkshop/elastic-timetable-vue`) 및 Svelte 5(`@blueheartsworkshop/elastic-timetable-svelte`) 패키지·데모
- [x] 같은 셀 `order` 재정렬, 카드↔막대 연동 강조·헤더 배지, 상단 고정 `pinnedTopItems` 밴드, `backgroundRanges`, `collapseEmptyRanges`, `nowIndicator="line"`

## 엔지니어링 노트

설계 배경과 핵심 아키텍처 트레이드오프는 기술 블로그에서 자세히 다룹니다:

- [예약이 몰려도 카드가 안 찌그러지는 시간표 만들기](https://blueheartsworkshop.github.io/notes/elastic-timetable-layout.html)

## 라이선스

[MIT](https://github.com/BlueHeartsWorkShop/elastic-timetable/blob/main/LICENSE)
