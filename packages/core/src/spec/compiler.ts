import type { ColumnDef, TimeInput, TimetableItem } from "../types.js";
import type { TimetableMonthOptionsSpec, TimetableSpec, TimetableViewSpec } from "./types.js";
import { validateTimetableSpec } from "./validator.js";

export interface ResolvedTimetableTimeAxis {
  readonly start: TimeInput;
  readonly end: TimeInput;
  readonly step: number;
}

export interface ResolvedTimetableItem extends TimetableItem {
  readonly title?: string;
  readonly meta?: Record<string, unknown>;
}

export interface ResolvedTimetableSpec {
  readonly view: TimetableViewSpec;
  readonly locale: string;
  readonly timeAxis: ResolvedTimetableTimeAxis;
  readonly columns: readonly ColumnDef[];
  readonly items: readonly ResolvedTimetableItem[];
  readonly monthOptions: TimetableMonthOptionsSpec;
}

const DEFAULT_START = "00:00";
const DEFAULT_END = "24:00";
const DEFAULT_STEP_MINUTES = 60;
const DEFAULT_LOCALE = "en";

function cloneColumns(columns: readonly ColumnDef[]): ColumnDef[] {
  return columns.map((column) => ({
    id: column.id,
    ...(column.label === undefined ? {} : { label: column.label }),
    ...(column.width === undefined ? {} : { width: column.width }),
    ...(column.minWidth === undefined ? {} : { minWidth: column.minWidth }),
    ...(column.pinned === undefined ? {} : { pinned: column.pinned }),
    ...(column.collapsible === undefined ? {} : { collapsible: column.collapsible }),
    ...(column.children === undefined ? {} : { children: cloneColumns(column.children) }),
  }));
}

function cloneMetaValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(cloneMetaValue);
  if (typeof value === "object" && value !== null) {
    const copy: Record<string, unknown> = {};
    for (const key of Object.keys(value)) {
      copy[key] = cloneMetaValue((value as Record<string, unknown>)[key]);
    }
    return copy;
  }
  return value;
}

function cloneMonthOptions(options: TimetableMonthOptionsSpec | undefined): TimetableMonthOptionsSpec {
  if (options === undefined) return {};
  return {
    ...(options.year === undefined ? {} : { year: options.year }),
    ...(options.month === undefined ? {} : { month: options.month }),
    ...(options.weekStartsOn === undefined ? {} : { weekStartsOn: options.weekStartsOn }),
    ...(options.today === undefined ? {} : { today: options.today }),
    ...(options.maxVisibleItems === undefined ? {} : { maxVisibleItems: options.maxVisibleItems }),
    ...(options.weekdayLabels === undefined ? {} : { weekdayLabels: [...options.weekdayLabels] }),
  };
}

/**
 * Validates a declarative timetable spec and normalizes it into core {@link TimetableItem},
 * {@link ColumnDef}, and time-axis shapes that layout helpers and framework adapters accept.
 */
export function resolveTimetableFromSpec(spec: TimetableSpec | string | unknown): ResolvedTimetableSpec {
  const validated = validateTimetableSpec(spec);
  const axis = validated.timeAxis;
  return {
    view: validated.view ?? "timetable",
    locale: validated.locale ?? DEFAULT_LOCALE,
    timeAxis: {
      start: axis?.start ?? DEFAULT_START,
      end: axis?.end ?? DEFAULT_END,
      step: axis?.stepMinutes ?? DEFAULT_STEP_MINUTES,
    },
    columns: cloneColumns(validated.columns),
    items: (validated.items ?? []).map((item) => ({
      id: item.id,
      column: item.columnId,
      start: item.start,
      end: item.end,
      ...(item.title === undefined ? {} : { title: item.title }),
      ...(item.groupId === undefined ? {} : { groupId: item.groupId }),
      ...(item.meta === undefined ? {} : { meta: cloneMetaValue(item.meta) as Record<string, unknown> }),
    })),
    monthOptions: cloneMonthOptions(validated.monthOptions),
  };
}
