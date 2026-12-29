# Declarative YAML Spec

[한국어](./yaml-spec.ko.md)

**1. Save `src/schedule.yaml` next to your component → 2. `<ElasticTimetable spec={scheduleYaml} />` (zero extra deps).**

```tsx
import scheduleYaml from "./schedule.yaml?raw";
import { ElasticTimetable } from "@blueheartsworkshop/elastic-timetable-react";
import "@blueheartsworkshop/elastic-timetable-react/styles.css";

export function Schedule() {
  return <ElasticTimetable spec={scheduleYaml} />;
}
```

> **Built-in zero-dep YAML parser:** Core ships a lightweight, prototype-pollution-safe YAML parser (`parseTimetableYaml`). Pass a raw YAML string **or** a plain spec object directly to `spec`, `validateTimetableSpec`, or `resolveTimetableFromSpec` — no extra package install required. Explicit props (`items`, `columns`, `start`, `end`, `step`, `view`, `monthOptions`) always override resolved spec fields.

Define timetable views, time axes, nested columns, items, and month-view options as validated YAML or JSON data using `@blueheartsworkshop/elastic-timetable/spec` (also re-exported from `@blueheartsworkshop/elastic-timetable`).

## Quick example

```yaml
# yaml-language-server: $schema=https://blueheartsworkshop.github.io/elastic-timetable/schemas/timetable-spec.schema.json
version: 1
view: timetable
locale: en
timeAxis:
  start: "09:00"
  end: "18:00"
  stepMinutes: 30
columns:
  - id: mon
    label: Monday
    collapsible: true
    children:
      - id: mon-a
        label: Studio A
        width: 200
        pinned: start
      - id: mon-b
        label: Studio B
        minWidth: 160
  - id: tue
    label: Tuesday
    children:
      - id: tue-a
        label: Studio A
items:
  - id: booking-1
    columnId: mon-a
    start: "09:00"
    end: "10:00"
    title: Profile shoot
    groupId: shoot-1
    meta:
      source: yaml
      priority: 1
  - id: booking-2
    columnId: tue-a
    start: 540
    end: 570
    title: Fitting
monthOptions:
  year: 2026
  month: 12
  weekStartsOn: 1
  today: "2026-12-01"
  maxVisibleItems: 3
  weekdayLabels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
```

## JSON Schema & IDE autocomplete

The package includes a JSON Schema Draft 2020-12 file for editor autocomplete and static validation:

- **Schema `$id`:** `https://blueheartsworkshop.github.io/elastic-timetable/schemas/timetable-spec.schema.json`
- **Bundled file:** `packages/core/schema/timetable-spec.schema.json` (published in npm under `schema/timetable-spec.schema.json`)

Add the directive comment at the top of any YAML file supported by `yaml-language-server`:

```yaml
# yaml-language-server: $schema=https://blueheartsworkshop.github.io/elastic-timetable/schemas/timetable-spec.schema.json
```

Or map files globally in VS Code (`.vscode/settings.json`):

```json
{
  "yaml.schemas": {
    "./node_modules/@blueheartsworkshop/elastic-timetable/schema/timetable-spec.schema.json": "*.timetable.yaml"
  }
}
```

## Schema reference

Every object schema (`root`, `timeAxis`, `column`, `item`, `monthOptions`) sets `additionalProperties: false`, so unknown keys are rejected at both schema time and runtime. Only `columns` is required at the root.

### Root (`TimetableSpec`)

| Field          | Type                        | Required | Default       | Notes                                            |
| -------------- | --------------------------- | -------- | ------------- | ------------------------------------------------ |
| `version`      | `1`                         | No       | —             | Must be `1` when present.                        |
| `view`         | `TimetableViewSpec`         | No       | `"timetable"` | `"timetable" \| "agenda" \| "board" \| "month"`. |
| `locale`       | `string`                    | No       | `"en"`        | Non-empty string.                                |
| `timeAxis`     | `TimetableTimeAxisSpec`     | No       | See below     | Normalized to `{ start, end, step }`.            |
| `columns`      | `ColumnDef[]`               | **Yes**  | —             | Array of columns; nested groups via `children`.  |
| `items`        | `TimetableItemSpec[]`       | No       | `[]`          | Each `columnId` must reference a leaf column.    |
| `monthOptions` | `TimetableMonthOptionsSpec` | No       | `{}`          | `MonthViewOptions` without `getItemDate`.        |

### `timeAxis` (`TimetableTimeAxisSpec`)

When omitted, `resolveTimetableFromSpec` defaults to `{ start: "00:00", end: "24:00", step: 60 }`.

| Field         | Type               | Required | Notes                                                 |
| ------------- | ------------------ | -------- | ----------------------------------------------------- |
| `start`       | `string \| number` | **Yes**  | Parsed via `toMinutes` (string) or finite minutes.    |
| `end`         | `string \| number` | **Yes**  | Must be strictly after `start` (`invalid-time-axis`). |
| `stepMinutes` | `number`           | **Yes**  | Finite number `> 0`. Normalized to `timeAxis.step`.   |

### `columns[]` (`ColumnDef`)

A column is a **leaf column** if it omits `children` or sets `children: []`. Items may only reference leaf columns. Every `id` must be unique across the entire column tree.

| Field         | Type               | Required | Notes                                                |
| ------------- | ------------------ | -------- | ---------------------------------------------------- |
| `id`          | `string`           | **Yes**  | Non-empty string, unique across all nesting levels.  |
| `label`       | `string`           | No       | Display label.                                       |
| `width`       | `number \| string` | No       | Non-negative finite number (px) or CSS length.       |
| `minWidth`    | `number \| string` | No       | Non-negative finite number (px) or CSS length.       |
| `pinned`      | `"start" \| "end"` | No       | Sticky horizontal scroll edge.                       |
| `collapsible` | `boolean`          | No       | Allows collapsing a group column into a summary row. |
| `children`    | `ColumnDef[]`      | No       | Nested child columns.                                |

### `items[]` (`TimetableItemSpec`)

| Field      | Type                      | Required | Notes                                                       |
| ---------- | ------------------------- | -------- | ----------------------------------------------------------- |
| `id`       | `string`                  | **Yes**  | Non-empty string, unique across `items`.                    |
| `columnId` | `string`                  | **Yes**  | Must match a leaf column `id`. Mapped to `item.column`.     |
| `start`    | `string \| number`        | **Yes**  | See accepted `timeInput` formats below.                     |
| `end`      | `string \| number`        | **Yes**  | See accepted `timeInput` formats below.                     |
| `title`    | `string`                  | No       | Optional display title.                                     |
| `groupId`  | `string`                  | No       | Optional linked booking group ID.                           |
| `meta`     | `Record<string, unknown>` | No       | Plain JSON-serializable object without circular references. |

### `meta` value rules

`meta` must be a plain object (`Object.prototype` or `null` prototype). Forbidden keys (`__proto__`, `constructor`, `prototype`) are rejected at every depth with code `prototype-pollution`.

| Value   | Allowed                                     |
| ------- | ------------------------------------------- |
| string  | `string`                                    |
| number  | finite `number` (not `NaN` / `Infinity`)   |
| boolean | `boolean`                                   |
| null    | `null`                                     |
| object  | nested plain object (recurses)            |
| array   | array of the allowed values above         |

### `monthOptions` (`TimetableMonthOptionsSpec`)

Corresponds to `Omit<MonthViewOptions, "getItemDate">`:

| Field             | Type       | Required | Notes                           |
| ----------------- | ---------- | -------- | ------------------------------- |
| `year`            | `number`   | No       | Finite number.                  |
| `month`           | `integer`  | No       | Integer from `1` to `12`.       |
| `weekStartsOn`    | `0 \| 1`   | No       | `0` = Sunday, `1` = Monday.     |
| `today`           | `string`   | No       | ISO date string (`YYYY-MM-DD`). |
| `maxVisibleItems` | `number`   | No       | Non-negative finite number.     |
| `weekdayLabels`   | `string[]` | No       | Array of weekday label strings. |

### Accepted `timeInput` formats

Validated by `toMinutes` in `packages/core/src/time.ts`:

- **Number:** finite minutes since `00:00` (for example, `540` for `09:00`).
- **String:** `"HH:mm"` or `"HH:mm:ss(.sss)"`, optionally with an ISO offset (`Z`, `+09:00`) or bracketed zone (`[Asia/Seoul]`). ISO date-time strings containing `"T"` (such as `"2026-12-01T09:30"`) use the part after `"T"`. `24:00` is allowed; anything past `24:00` throws.

## Validation & resolution API

Import from `@blueheartsworkshop/elastic-timetable/spec` (or from the root package `@blueheartsworkshop/elastic-timetable`):

- **`validateTimetableSpec(input: unknown): TimetableSpec`**
  Validates an untrusted spec without mutating it. Collects every validation issue found and throws a `TimetableSpecError` if any exist.
- **`resolveTimetableFromSpec(spec: TimetableSpec | unknown): ResolvedTimetableSpec`**
  Calls `validateTimetableSpec`, clones `columns`, `meta`, and `monthOptions` without mutating the input, applies defaults (`view: "timetable"`, `locale: "en"`, `timeAxis: { start: "00:00", end: "24:00", step: 60 }`, `items: []`, `monthOptions: {}`), maps `columnId` to `column`, and maps `stepMinutes` to `step`.
- **`TimetableSpecError`**
  Extends `Error` with `name = "TimetableSpecError"` and `readonly issues: readonly SpecValidationIssue[]` (`{ path, code, message }`). Its message summarizes up to the first 3 issues and appends `; and N more` when additional issues exist.

### Validation issue codes

| Code                  | When raised                                                                                          |
| --------------------- | ---------------------------------------------------------------------------------------------------- |
| `prototype-pollution` | A key is `__proto__`, `constructor`, or `prototype` at any depth.                                    |
| `unknown-key`         | An unexpected key is present on an object with a closed key set.                                     |
| `non-finite-number`   | A time value or `meta` number is `NaN` or `±Infinity`.                                               |
| `invalid-time`        | A time string cannot be parsed by `toMinutes`.                                                       |
| `invalid-type`        | A field has the wrong runtime type (or non-plain `meta` object).                                     |
| `invalid-number`      | A numeric field (`width`, `minWidth`, `year`, `maxVisibleItems`) fails range/finiteness checks.      |
| `invalid-id`          | A column or item `id` is missing, non-string, or empty.                                              |
| `duplicate-column-id` | Two columns share the same `id` (including nested `children`).                                       |
| `duplicate-item-id`   | Two items share the same `id`.                                                                       |
| `invalid-value`       | Invalid enum/range (`pinned`, `month`, `weekStartsOn`) or circular `meta`.                           |
| `unknown-column`      | An item's `columnId` does not match any leaf column `id`.                                            |
| `required`            | A required field (`columns`, `timeAxis.start`, `timeAxis.end`, `item.start`, `item.end`) is missing. |
| `invalid-step`        | `timeAxis.stepMinutes` is non-finite or `<= 0`.                                                      |
| `invalid-time-axis`   | `timeAxis.end` is not strictly after `timeAxis.start`.                                               |
| `invalid-version`     | `version` is present and not `1`.                                                                    |
| `invalid-view`        | `view` is not one of `"timetable"`, `"agenda"`, `"board"`, `"month"`.                                |

### Exported TypeScript types

From `@blueheartsworkshop/elastic-timetable/spec`:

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

## Usage examples

### Parse YAML and compute layout

```ts
import { computeLayout } from "@blueheartsworkshop/elastic-timetable";
import { parseTimetableYaml, resolveTimetableFromSpec } from "@blueheartsworkshop/elastic-timetable/spec";

// Either parse explicitly...
const spec = parseTimetableYaml(yamlText);
// ...or pass the raw YAML string straight to resolveTimetableFromSpec
const resolved = resolveTimetableFromSpec(yamlText);

const layout = computeLayout(resolved.items, resolved.columns, resolved.timeAxis);
```

### Handle `TimetableSpecError`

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

## Next steps

- Pass resolved specs to React, Vue, Svelte, or Web Components: [Frameworks](./frameworks.md)
- Full component props, events, and core API: [Component API](./api.md)
