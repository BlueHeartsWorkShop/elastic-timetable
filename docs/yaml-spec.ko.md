# 선언적 YAML 스펙

[English](./yaml-spec.md)

**1. 컴포넌트 옆에 `src/schedule.yaml` 저장 → 2. `<ElasticTimetable spec={scheduleYaml} />` (추가 의존성 0개).**

```tsx
import scheduleYaml from "./schedule.yaml?raw";
import { ElasticTimetable } from "@blueheartsworkshop/elastic-timetable-react";
import "@blueheartsworkshop/elastic-timetable-react/styles.css";

export function Schedule() {
  return <ElasticTimetable spec={scheduleYaml} />;
}
```

> **내장 제로 의존성 YAML 파서:** 코어에 프로토타입 오염 방지 처리된 경량 YAML 파서(`parseTimetableYaml`)가 기본 내장되어 있습니다. 외부 패키지 설치 없이 YAML 문자열 **또는** 일반 스펙 객체를 `spec`, `validateTimetableSpec`, `resolveTimetableFromSpec`에 그대로 전달하세요. 명시적 props(`items`, `columns`, `start`, `end`, `step`, `view`, `monthOptions`)는 항상 스펙의 값을 덮어씁니다.

`@blueheartsworkshop/elastic-timetable/spec`(루트 패키지 `@blueheartsworkshop/elastic-timetable`에서도 재내보냄)을 사용해 타임테이블의 뷰, 시간 축, 중첩 열, 항목, 월간 뷰 옵션을 검증 가능한 YAML 또는 JSON 데이터로 선언할 수 있습니다.

## 빠른 예제

```yaml
# yaml-language-server: $schema=https://blueheartsworkshop.github.io/elastic-timetable/schemas/timetable-spec.schema.json
version: 1
view: timetable
locale: ko-KR
timeAxis:
  start: "09:00"
  end: "18:00"
  stepMinutes: 30
columns:
  - id: mon
    label: 월요일
    collapsible: true
    children:
      - id: mon-a
        label: A 스튜디오
        width: 200
        pinned: start
      - id: mon-b
        label: B 스튜디오
        minWidth: 160
  - id: tue
    label: 화요일
    children:
      - id: tue-a
        label: A 스튜디오
items:
  - id: booking-1
    columnId: mon-a
    start: "09:00"
    end: "10:00"
    title: 프로필 촬영
    groupId: shoot-1
    meta:
      source: yaml
      priority: 1
  - id: booking-2
    columnId: tue-a
    start: 540
    end: 570
    title: 피팅
monthOptions:
  year: 2026
  month: 12
  weekStartsOn: 1
  today: "2026-12-01"
  maxVisibleItems: 3
  weekdayLabels: ["일", "월", "화", "수", "목", "금", "토"]
```

## JSON Schema 및 IDE 자동 완성

편집기 자동 완성과 정적 검증을 위한 JSON Schema Draft 2020-12 파일이 함께 제공됩니다.

- **스키마 `$id`:** `https://blueheartsworkshop.github.io/elastic-timetable/schemas/timetable-spec.schema.json`
- **번들 파일:** `packages/core/schema/timetable-spec.schema.json` (npm 패키지의 `schema/timetable-spec.schema.json`으로 배포)

`yaml-language-server`를 지원하는 편집기에서는 YAML 파일 맨 위에 아래 주석을 추가하세요.

```yaml
# yaml-language-server: $schema=https://blueheartsworkshop.github.io/elastic-timetable/schemas/timetable-spec.schema.json
```

또는 VS Code 설정(`.vscode/settings.json`)에서 파일 패턴별로 스키마를 연결할 수 있습니다.

```json
{
  "yaml.schemas": {
    "./node_modules/@blueheartsworkshop/elastic-timetable/schema/timetable-spec.schema.json": "*.timetable.yaml"
  }
}
```

## 스키마 레퍼런스

모든 객체 스키마(`root`, `timeAxis`, `column`, `item`, `monthOptions`)는 `additionalProperties: false`로 설정되어 있어 알 수 없는 키가 스키마 검증과 런타임 검증 모두에서 거부됩니다. 루트에서 필수인 필드는 `columns`뿐입니다.

### 루트 (`TimetableSpec`)

| 필드           | 타입                        | 필수   | 기본값        | 설명                                             |
| -------------- | --------------------------- | ------ | ------------- | ------------------------------------------------ |
| `version`      | `1`                         | 아니오 | —             | 지정할 경우 반드시 `1`이어야 합니다.             |
| `view`         | `TimetableViewSpec`         | 아니오 | `"timetable"` | `"timetable" \| "agenda" \| "board" \| "month"`. |
| `locale`       | `string`                    | 아니오 | `"en"`        | 비어 있지 않은 문자열.                           |
| `timeAxis`     | `TimetableTimeAxisSpec`     | 아니오 | 아래 참조     | `{ start, end, step }` 형태로 정규화됩니다.      |
| `columns`      | `ColumnDef[]`               | **예** | —             | 열 배열. `children`으로 중첩 그룹을 구성합니다.  |
| `items`        | `TimetableItemSpec[]`       | 아니오 | `[]`          | 각 `columnId`는 리프 열을 가리켜야 합니다.       |
| `monthOptions` | `TimetableMonthOptionsSpec` | 아니오 | `{}`          | `getItemDate`를 제외한 `MonthViewOptions`.       |

### `timeAxis` (`TimetableTimeAxisSpec`)

생략하면 `resolveTimetableFromSpec`이 `{ start: "00:00", end: "24:00", step: 60 }`을 기본값으로 사용합니다.

| 필드          | 타입               | 필수   | 설명                                                      |
| ------------- | ------------------ | ------ | --------------------------------------------------------- |
| `start`       | `string \| number` | **예** | 문자열은 `toMinutes`로 파싱, 숫자는 유한한 분 단위 값.    |
| `end`         | `string \| number` | **예** | `start`보다 반드시 뒤여야 합니다 (`invalid-time-axis`).   |
| `stepMinutes` | `number`           | **예** | `0`보다 큰 유한한 숫자. `timeAxis.step`으로 정규화됩니다. |

### `columns[]` (`ColumnDef`)

`children`이 없거나 빈 배열(`children: []`)인 열을 **리프 열(leaf column)**이라고 합니다. 항목(`items`)은 리프 열만 참조할 수 있으며, 모든 `id`는 전체 열 트리에서 고유해야 합니다.

| 필드          | 타입               | 필수   | 설명                                                   |
| ------------- | ------------------ | ------ | ------------------------------------------------------ |
| `id`          | `string`           | **예** | 비어 있지 않은 문자열. 모든 중첩 단계에서 고유해야 함. |
| `label`       | `string`           | 아니오 | 화면 표시용 라벨.                                      |
| `width`       | `number \| string` | 아니오 | 음수가 아닌 유한한 숫자(px) 또는 CSS 길이 문자열.      |
| `minWidth`    | `number \| string` | 아니오 | 음수가 아닌 유한한 숫자(px) 또는 CSS 길이 문자열.      |
| `pinned`      | `"start" \| "end"` | 아니오 | 가로 스크롤 시 고정할 가장자리.                        |
| `collapsible` | `boolean`          | 아니오 | 그룹 열을 요약 행으로 접을 수 있는지 여부.             |
| `children`    | `ColumnDef[]`      | 아니오 | 중첩된 하위 열 목록.                                   |

### `items[]` (`TimetableItemSpec`)

| 필드       | 타입                      | 필수   | 설명                                                      |
| ---------- | ------------------------- | ------ | --------------------------------------------------------- |
| `id`       | `string`                  | **예** | 비어 있지 않은 문자열. `items` 안에서 고유해야 함.        |
| `columnId` | `string`                  | **예** | 리프 열 `id`와 일치해야 함. `item.column`으로 매핑됩니다. |
| `start`    | `string \| number`        | **예** | 아래 허용 `timeInput` 형식 참조.                          |
| `end`      | `string \| number`        | **예** | 아래 허용 `timeInput` 형식 참조.                          |
| `title`    | `string`                  | 아니오 | 선택적 표시 제목.                                         |
| `groupId`  | `string`                  | 아니오 | 연결된 예약 그룹 ID.                                      |
| `meta`     | `Record<string, unknown>` | 아니오 | 순환 참조가 없는 일반 JSON 직렬화 가능 객체.              |

### `meta` 값 규칙

`meta`는 일반 객체(`Object.prototype` 또는 `null` 프로토타입)여야 합니다. `__proto__`, `constructor`, `prototype` 키는 모든 깊이에서 `prototype-pollution` 코드로 거부됩니다.

| 값      | 허용                                     |
| -------- | --------------------------------------- |
| 문자열   | `string`                                |
| 숫자     | 유한한 `number` (NaN / `Infinity` 아님) |
| 불리언   | `boolean`                               |
| `null`  | `null`                                  |
| 객체     | 중첩 일반 객체 (재귀)                   |
| 배열     | 위 허용 값들의 배열                      |

### `monthOptions` (`TimetableMonthOptionsSpec`)

`Omit<MonthViewOptions, "getItemDate">`에 해당합니다.

| 필드              | 타입       | 필수   | 설명                            |
| ----------------- | ---------- | ------ | ------------------------------- |
| `year`            | `number`   | 아니오 | 유한한 숫자.                    |
| `month`           | `integer`  | 아니오 | `1`~`12` 사이의 정수.           |
| `weekStartsOn`    | `0 \| 1`   | 아니오 | `0` = 일요일, `1` = 월요일.     |
| `today`           | `string`   | 아니오 | ISO 날짜 문자열 (`YYYY-MM-DD`). |
| `maxVisibleItems` | `number`   | 아니오 | 음수가 아닌 유한한 숫자.        |
| `weekdayLabels`   | `string[]` | 아니오 | 요일 라벨 문자열 배열.          |

### 허용되는 `timeInput` 형식

`packages/core/src/time.ts`의 `toMinutes`로 검증됩니다.

- **숫자:** `00:00`부터의 유한한 분 단위 값 (예: `09:00`은 `540`).
- **문자열:** `"HH:mm"` 또는 `"HH:mm:ss(.sss)"` 형식이며, 선택적으로 ISO 오프셋(`Z`, `+09:00`)이나 대괄호 타임존(`[Asia/Seoul]`)을 붙일 수 있습니다. `"T"`를 포함한 ISO 날짜-시간 문자열(예: `"2026-12-01T09:30"`)은 `"T"` 뒤의 시각 부분만 사용합니다. `24:00`까지 허용되며 그 이후 값은 오류를 던집니다.

## 검증 및 변환 API

`@blueheartsworkshop/elastic-timetable/spec`(또는 루트 패키지 `@blueheartsworkshop/elastic-timetable`)에서 가져옵니다.

- **`validateTimetableSpec(input: unknown): TimetableSpec`**
  입력을 변경하지 않고 검증합니다. 발견한 모든 검증 이슈를 모아 `TimetableSpecError`를 던집니다.
- **`resolveTimetableFromSpec(spec: TimetableSpec | unknown): ResolvedTimetableSpec`**
  `validateTimetableSpec`을 호출하고 `columns`, `meta`, `monthOptions`를 입력을 변경하지 않는 채 복제한 뒤 기본값(`view: "timetable"`, `locale: "en"`, `timeAxis: { start: "00:00", end: "24:00", step: 60 }`, `items: []`, `monthOptions: {}`)을 채웁니다. `columnId`는 `item.column`으로, `stepMinutes`는 `timeAxis.step`으로 매핑됩니다.
- **`TimetableSpecError`**
  `Error`를 상속하며 `name = "TimetableSpecError"`, `readonly issues: readonly SpecValidationIssue[]`(`{ path, code, message }`)를 가집니다. 메시지에는 최대 처음 3개 이슈를 요약하고, 그 이상일 때 `; and N more`를 붙입니다.

### 검증 이슈 코드

| 코드                  | 발생 조건                                                                                          |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| `prototype-pollution` | 어느 깊이에서든 키가 `__proto__`, `constructor`, `prototype`인 경우.                               |
| `unknown-key`         | 허용 키 집합이 닫힌 객체에 알 수 없는 키가 포함된 경우.                                            |
| `non-finite-number`   | 시간 값이나 `meta` 숫자가 `NaN` 또는 `±Infinity`인 경우.                                           |
| `invalid-time`        | 시간 문자열을 `toMinutes`로 파싱할 수 없는 경우.                                                   |
| `invalid-type`        | 필드 타입이 잘못되었거나 `meta`가 일반 객체가 아닌 경우.                                           |
| `invalid-number`      | 숫자 필드(`width`, `minWidth`, `year`, `maxVisibleItems`)가 범위/유한성 검사를 통과하지 못한 경우. |
| `invalid-id`          | 열 또는 항목의 `id`가 없거나 문자열이 아니거나 빈 문자열인 경우.                                   |
| `duplicate-column-id` | 중첩 `children`을 포함해 열 `id`가 중복된 경우.                                                    |
| `duplicate-item-id`   | 항목 `id`가 중복된 경우.                                                                           |
| `invalid-value`       | 잘못된 enum/범위(`pinned`, `month`, `weekStartsOn`) 또는 순환 참조 `meta`.                         |
| `unknown-column`      | 항목의 `columnId`가 어떤 리프 열 `id`와도 일치하지 않는 경우.                                      |
| `required`            | 필수 필드(`columns`, `timeAxis.start`, `timeAxis.end`, `item.start`, `item.end`)가 누락된 경우.    |
| `invalid-step`        | `timeAxis.stepMinutes`가 유한하지 않거나 `<= 0`인 경우.                                            |
| `invalid-time-axis`   | `timeAxis.end`가 `timeAxis.start`보다 뒤가 아닌 경우.                                              |
| `invalid-version`     | `version`이 존재하지만 `1`이 아닌 경우.                                                            |
| `invalid-view`        | `view`가 `"timetable"`, `"agenda"`, `"board"`, `"month"` 중 하나가 아닌 경우.                      |

### 내보내는 TypeScript 타입

`@blueheartsworkshop/elastic-timetable/spec`에서 내보내는 타입 목록:

- `TimetableSpec`
- `TimetableViewSpec`
- `TimetableTimeAxisSpec`
- `TimetableItemSpec`
- `TimetableMonthOptionsSpec`
- `ResolvedTimetableSpec`
- `ResolvedTimetableTimeAxis`
- `ResolvedTimetableItem`
- `SpecValidationIssue`
- `TimetableSpecError`

## 사용 예제

### YAML 파싱 및 레이아웃 계산

```ts
import { computeLayout } from "@blueheartsworkshop/elastic-timetable";
import { parseTimetableYaml, resolveTimetableFromSpec } from "@blueheartsworkshop/elastic-timetable/spec";

// 명시적으로 파싱하거나...
const spec = parseTimetableYaml(yamlText);
// ...YAML 문자열을 resolveTimetableFromSpec에 바로 전달할 수 있습니다.
const resolved = resolveTimetableFromSpec(yamlText);

const layout = computeLayout(resolved.items, resolved.columns, resolved.timeAxis);
```

### `TimetableSpecError` 처리

```ts
import { TimetableSpecError, validateTimetableSpec } from "@blueheartsworkshop/elastic-timetable/spec";

try {
  const spec = validateTimetableSpec(yamlText);
  console.log("Valid columns:", spec.columns.length);
} catch (err) {
  if (err instanceof TimetableSpecError) {
    for (const issue of err.issues) {
      console.error(`[${issue.code}] ${issue.path}: ${issue.message}`);
    }
  } else {
    throw err;
  }
}
```

## 다음 단계

- 변환된 스펙을 React, Vue, Svelte, Web Components에 연결하기: [Vue · Svelte 가이드](./frameworks.ko.md)
- 전체 컴포넌트 props, 이벤트, 코어 API: [컴포넌트 API](./api.ko.md)
