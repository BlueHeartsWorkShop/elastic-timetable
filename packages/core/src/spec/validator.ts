import { toMinutes } from "../time.js";
import {
  type SpecValidationIssue,
  type TimetableSpec,
  TimetableSpecError,
  type TimetableTimeAxisSpec,
} from "./types.js";
import { parseYamlDocument } from "./yaml.js";

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const ROOT_KEYS = new Set(["version", "view", "locale", "timeAxis", "columns", "items", "monthOptions"]);
const TIME_AXIS_KEYS = new Set(["start", "end", "stepMinutes"]);
const COLUMN_KEYS = new Set(["id", "label", "width", "minWidth", "pinned", "collapsible", "children"]);
const ITEM_KEYS = new Set(["id", "columnId", "start", "end", "title", "groupId", "meta"]);
const MONTH_OPTION_KEYS = new Set(["year", "month", "weekStartsOn", "today", "maxVisibleItems", "weekdayLabels"]);
const VIEW_VALUES = new Set(["timetable", "agenda", "board", "month"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function addIssue(issues: SpecValidationIssue[], path: string, code: string, message: string): void {
  issues.push({ path, code, message });
}

function keyPath(path: string, key: string): string {
  return path === "$" ? `$.${key}` : `${path}.${key}`;
}

function checkKeys(
  record: Record<string, unknown>,
  path: string,
  allowed: ReadonlySet<string>,
  issues: SpecValidationIssue[],
): void {
  for (const key of Object.keys(record)) {
    const nextPath = keyPath(path, key);
    if (FORBIDDEN_KEYS.has(key)) {
      addIssue(issues, nextPath, "prototype-pollution", `Forbidden key "${key}" is not allowed.`);
    } else if (!allowed.has(key)) {
      addIssue(issues, nextPath, "unknown-key", `Unknown key "${key}".`);
    }
  }
}

function parseTimeValue(value: unknown, path: string, issues: SpecValidationIssue[]): number | undefined {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      addIssue(issues, path, "non-finite-number", `Time value must be finite (got ${value}).`);
      return undefined;
    }
    return value;
  }
  if (typeof value === "string") {
    try {
      return toMinutes(value);
    } catch {
      addIssue(issues, path, "invalid-time", `Invalid time value "${value}".`);
      return undefined;
    }
  }
  addIssue(issues, path, "invalid-type", "Time value must be a string or a finite number.");
  return undefined;
}

function validateLength(value: unknown, path: string, issues: SpecValidationIssue[]): void {
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value < 0) {
      addIssue(issues, path, "invalid-number", "Length must be a non-negative finite number.");
    }
    return;
  }
  if (typeof value !== "string") {
    addIssue(issues, path, "invalid-type", "Length must be a string or a non-negative finite number.");
  }
}

function validateColumns(
  value: unknown,
  path: string,
  columnIds: Set<string>,
  leafColumns: Record<string, true>,
  issues: SpecValidationIssue[],
): void {
  if (!Array.isArray(value)) {
    addIssue(issues, path, "invalid-type", "Columns must be an array.");
    return;
  }
  value.forEach((entry, index) => {
    const entryPath = `${path}[${index}]`;
    if (!isRecord(entry)) {
      addIssue(issues, entryPath, "invalid-type", "Column must be an object.");
      return;
    }
    checkKeys(entry, entryPath, COLUMN_KEYS, issues);

    let id: string | undefined;
    if (!Object.hasOwn(entry, "id") || typeof entry.id !== "string" || entry.id.length === 0) {
      addIssue(issues, `${entryPath}.id`, "invalid-id", "Column id must be a non-empty string.");
    } else {
      id = entry.id;
      if (columnIds.has(id)) {
        addIssue(issues, `${entryPath}.id`, "duplicate-column-id", `Duplicate column id "${id}".`);
      } else {
        columnIds.add(id);
      }
    }

    if (Object.hasOwn(entry, "label") && typeof entry.label !== "string") {
      addIssue(issues, `${entryPath}.label`, "invalid-type", "Column label must be a string.");
    }
    if (Object.hasOwn(entry, "width")) validateLength(entry.width, `${entryPath}.width`, issues);
    if (Object.hasOwn(entry, "minWidth")) validateLength(entry.minWidth, `${entryPath}.minWidth`, issues);
    if (Object.hasOwn(entry, "pinned") && entry.pinned !== "start" && entry.pinned !== "end") {
      addIssue(issues, `${entryPath}.pinned`, "invalid-value", 'Column pinned must be "start" or "end".');
    }
    if (Object.hasOwn(entry, "collapsible") && typeof entry.collapsible !== "boolean") {
      addIssue(issues, `${entryPath}.collapsible`, "invalid-type", "Column collapsible must be a boolean.");
    }

    if (Object.hasOwn(entry, "children")) {
      const children = entry.children;
      if (!Array.isArray(children)) {
        addIssue(issues, `${entryPath}.children`, "invalid-type", "Column children must be an array.");
        return;
      }
      validateColumns(children, `${entryPath}.children`, columnIds, leafColumns, issues);
      if (children.length === 0 && id !== undefined) leafColumns[id] = true;
    } else if (id !== undefined) {
      leafColumns[id] = true;
    }
  });
}

function validateMeta(value: unknown, path: string, issues: SpecValidationIssue[], seen: WeakSet<object>): void {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      addIssue(issues, path, "non-finite-number", `Number must be finite (got ${value}).`);
    }
    return;
  }
  if (typeof value !== "object" || value === null) return;
  if (seen.has(value)) {
    addIssue(issues, path, "invalid-value", "Meta must not contain circular references.");
    return;
  }
  seen.add(value);
  if (Array.isArray(value)) {
    value.forEach((entry, index) => {
      validateMeta(entry, `${path}[${index}]`, issues, seen);
    });
    return;
  }
  if (!isRecord(value)) {
    addIssue(issues, path, "invalid-type", "Meta must be a plain JSON-serializable object.");
    return;
  }
  for (const key of Object.keys(value)) {
    const nextPath = keyPath(path, key);
    if (FORBIDDEN_KEYS.has(key)) {
      addIssue(issues, nextPath, "prototype-pollution", `Forbidden key "${key}" is not allowed.`);
      continue;
    }
    validateMeta(value[key], nextPath, issues, seen);
  }
  seen.delete(value);
}

function validateItems(
  value: unknown,
  path: string,
  leafColumns: Record<string, true>,
  issues: SpecValidationIssue[],
): void {
  if (!Array.isArray(value)) {
    addIssue(issues, path, "invalid-type", "Items must be an array.");
    return;
  }
  const itemIds = new Set<string>();
  value.forEach((entry, index) => {
    const entryPath = `${path}[${index}]`;
    if (!isRecord(entry)) {
      addIssue(issues, entryPath, "invalid-type", "Item must be an object.");
      return;
    }
    checkKeys(entry, entryPath, ITEM_KEYS, issues);

    if (!Object.hasOwn(entry, "id") || typeof entry.id !== "string" || entry.id.length === 0) {
      addIssue(issues, `${entryPath}.id`, "invalid-id", "Item id must be a non-empty string.");
    } else if (itemIds.has(entry.id)) {
      addIssue(issues, `${entryPath}.id`, "duplicate-item-id", `Duplicate item id "${entry.id}".`);
    } else {
      itemIds.add(entry.id);
    }

    if (!Object.hasOwn(entry, "columnId") || typeof entry.columnId !== "string" || entry.columnId.length === 0) {
      addIssue(issues, `${entryPath}.columnId`, "invalid-type", "Item columnId must be a non-empty string.");
    } else if (!Object.hasOwn(leafColumns, entry.columnId)) {
      addIssue(
        issues,
        `${entryPath}.columnId`,
        "unknown-column",
        `Item "${String(entry.id)}" references unknown leaf column "${entry.columnId}".`,
      );
    }

    if (!Object.hasOwn(entry, "start")) {
      addIssue(issues, `${entryPath}.start`, "required", "Item start is required.");
    } else {
      parseTimeValue(entry.start, `${entryPath}.start`, issues);
    }
    if (!Object.hasOwn(entry, "end")) {
      addIssue(issues, `${entryPath}.end`, "required", "Item end is required.");
    } else {
      parseTimeValue(entry.end, `${entryPath}.end`, issues);
    }

    if (Object.hasOwn(entry, "title") && typeof entry.title !== "string") {
      addIssue(issues, `${entryPath}.title`, "invalid-type", "Item title must be a string.");
    }
    if (Object.hasOwn(entry, "groupId") && typeof entry.groupId !== "string") {
      addIssue(issues, `${entryPath}.groupId`, "invalid-type", "Item groupId must be a string.");
    }
    if (Object.hasOwn(entry, "meta")) {
      if (!isRecord(entry.meta)) {
        addIssue(issues, `${entryPath}.meta`, "invalid-type", "Item meta must be an object.");
      } else {
        validateMeta(entry.meta, `${entryPath}.meta`, issues, new WeakSet());
      }
    }
  });
}

function validateTimeAxis(
  value: unknown,
  path: string,
  issues: SpecValidationIssue[],
): TimetableTimeAxisSpec | undefined {
  if (!isRecord(value)) {
    addIssue(issues, path, "invalid-type", "timeAxis must be an object.");
    return undefined;
  }
  const startingIssueCount = issues.length;
  checkKeys(value, path, TIME_AXIS_KEYS, issues);

  let startMinutes: number | undefined;
  if (!Object.hasOwn(value, "start")) {
    addIssue(issues, `${path}.start`, "required", "timeAxis.start is required.");
  } else {
    startMinutes = parseTimeValue(value.start, `${path}.start`, issues);
  }
  let endMinutes: number | undefined;
  if (!Object.hasOwn(value, "end")) {
    addIssue(issues, `${path}.end`, "required", "timeAxis.end is required.");
  } else {
    endMinutes = parseTimeValue(value.end, `${path}.end`, issues);
  }

  if (!Object.hasOwn(value, "stepMinutes") || typeof value.stepMinutes !== "number") {
    addIssue(issues, `${path}.stepMinutes`, "invalid-type", "timeAxis.stepMinutes must be a number.");
  } else if (!Number.isFinite(value.stepMinutes) || value.stepMinutes <= 0) {
    addIssue(
      issues,
      `${path}.stepMinutes`,
      "invalid-step",
      "timeAxis.stepMinutes must be a finite number greater than 0.",
    );
  }

  if (startMinutes !== undefined && endMinutes !== undefined && startMinutes >= endMinutes) {
    addIssue(issues, path, "invalid-time-axis", "timeAxis.end must be after timeAxis.start.");
  }

  if (issues.length > startingIssueCount) return undefined;
  return {
    start: value.start as string | number,
    end: value.end as string | number,
    stepMinutes: value.stepMinutes as number,
  };
}

function validateMonthOptions(value: unknown, path: string, issues: SpecValidationIssue[]): void {
  if (!isRecord(value)) {
    addIssue(issues, path, "invalid-type", "monthOptions must be an object.");
    return;
  }
  checkKeys(value, path, MONTH_OPTION_KEYS, issues);
  if (Object.hasOwn(value, "year") && (typeof value.year !== "number" || !Number.isFinite(value.year))) {
    addIssue(issues, `${path}.year`, "invalid-number", "monthOptions.year must be a finite number.");
  }
  if (
    Object.hasOwn(value, "month") &&
    (typeof value.month !== "number" || !Number.isInteger(value.month) || value.month < 1 || value.month > 12)
  ) {
    addIssue(issues, `${path}.month`, "invalid-value", "monthOptions.month must be an integer from 1 to 12.");
  }
  if (Object.hasOwn(value, "weekStartsOn") && value.weekStartsOn !== 0 && value.weekStartsOn !== 1) {
    addIssue(issues, `${path}.weekStartsOn`, "invalid-value", "monthOptions.weekStartsOn must be 0 or 1.");
  }
  if (Object.hasOwn(value, "today") && typeof value.today !== "string") {
    addIssue(issues, `${path}.today`, "invalid-type", "monthOptions.today must be a string.");
  }
  if (
    Object.hasOwn(value, "maxVisibleItems") &&
    (typeof value.maxVisibleItems !== "number" || !Number.isFinite(value.maxVisibleItems) || value.maxVisibleItems < 0)
  ) {
    addIssue(
      issues,
      `${path}.maxVisibleItems`,
      "invalid-number",
      "monthOptions.maxVisibleItems must be a non-negative finite number.",
    );
  }
  if (
    Object.hasOwn(value, "weekdayLabels") &&
    (!Array.isArray(value.weekdayLabels) || value.weekdayLabels.some((label) => typeof label !== "string"))
  ) {
    addIssue(
      issues,
      `${path}.weekdayLabels`,
      "invalid-type",
      "monthOptions.weekdayLabels must be an array of strings.",
    );
  }
}

/**
 * Validates an untrusted declarative timetable spec. Throws a {@link TimetableSpecError}
 * carrying every issue found, and never mutates the input.
 */
export function validateTimetableSpec(input: unknown): TimetableSpec {
  const target = typeof input === "string" ? parseYamlDocument(input) : input;
  const issues: SpecValidationIssue[] = [];
  if (!isRecord(target)) {
    addIssue(issues, "$", "invalid-type", "Timetable spec must be an object.");
    throw new TimetableSpecError(issues);
  }
  checkKeys(target, "$", ROOT_KEYS, issues);

  if (Object.hasOwn(target, "version") && target.version !== 1) {
    addIssue(issues, "$.version", "invalid-version", "version must be 1 when present.");
  }
  if (Object.hasOwn(target, "view")) {
    if (typeof target.view !== "string" || !VIEW_VALUES.has(target.view)) {
      addIssue(issues, "$.view", "invalid-view", 'view must be one of "timetable", "agenda", "board", or "month".');
    }
  }
  if (Object.hasOwn(target, "locale") && (typeof target.locale !== "string" || target.locale.length === 0)) {
    addIssue(issues, "$.locale", "invalid-type", "locale must be a non-empty string.");
  }
  if (Object.hasOwn(target, "timeAxis")) {
    validateTimeAxis(target.timeAxis, "$.timeAxis", issues);
  }

  const columnIds = new Set<string>();
  const leafColumns: Record<string, true> = Object.create(null);
  if (!Object.hasOwn(target, "columns")) {
    addIssue(issues, "$.columns", "required", "columns is required.");
  } else {
    validateColumns(target.columns, "$.columns", columnIds, leafColumns, issues);
  }
  if (Object.hasOwn(target, "items")) {
    validateItems(target.items, "$.items", leafColumns, issues);
  }
  if (Object.hasOwn(target, "monthOptions")) {
    validateMonthOptions(target.monthOptions, "$.monthOptions", issues);
  }

  if (issues.length > 0) throw new TimetableSpecError(issues);
  return target as unknown as TimetableSpec;
}
