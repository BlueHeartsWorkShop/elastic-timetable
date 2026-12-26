/**
 * An agenda (list) view of the same items and columns a timetable shows: entries grouped by leaf column
 * and sorted by time, with the column, overnight and collapsed-group rules of `computeLayout`.
 */
import { flattenColumns } from "./columns.js";
import { carryOverInterval, normalizeItemMinutes, resolveNextDayColumn } from "./layout.js";
import { resolveTimeAdapter, type TimeAdapter } from "./timeAdapter.js";
import type { ColumnDef, LeafColumn, NextDayColumnOption, SkippedItem, TimeInput, TimetableItem } from "./types.js";

const MINUTES_PER_DAY = 24 * 60;

export interface AgendaEntry<T extends TimetableItem = TimetableItem> {
  readonly item: T;
  /** The column the entry is listed in, which may be a collapsed group's summary or a next-day column. */
  readonly columnId: string;
  /** Start in minutes on that column's axis. */
  readonly start: number;
  readonly end: number;
  /** `start` to `end`, formatted by the time adapter. */
  readonly timeLabel: string;
  /** The part of an overnight item carried over into the next day's column. */
  readonly carriedOver: boolean;
}

export interface AgendaGroup<T extends TimetableItem = TimetableItem> {
  readonly column: LeafColumn;
  readonly entries: readonly AgendaEntry<T>[];
}

export interface ComputeAgendaOptions {
  /** First time on the axis (inclusive). */
  readonly start: TimeInput;
  /** Last time on the axis (exclusive). */
  readonly end: TimeInput;
  readonly nextDayColumn?: NextDayColumnOption;
  /** Ids of group columns that should be flattened into a single collapsed summary leaf column. */
  readonly collapsedGroupIds?: readonly string[];
  readonly timeAdapter?: TimeAdapter;
  /** Also returns columns without entries. Defaults to `false`. */
  readonly includeEmptyColumns?: boolean;
}

export interface AgendaResult<T extends TimetableItem = TimetableItem> {
  /** In column order. */
  readonly groups: readonly AgendaGroup<T>[];
  readonly skipped: readonly SkippedItem[];
}

interface SortableEntry<T extends TimetableItem> {
  readonly entry: AgendaEntry<T>;
  readonly inputIndex: number;
}

function compareEntries<T extends TimetableItem>(a: SortableEntry<T>, b: SortableEntry<T>): number {
  const byTime = a.entry.start - b.entry.start || a.entry.end - b.entry.end;
  if (byTime !== 0) return byTime;
  const ao = a.entry.item.order ?? Number.POSITIVE_INFINITY;
  const bo = b.entry.item.order ?? Number.POSITIVE_INFINITY;
  if (ao !== bo) return ao < bo ? -1 : 1;
  return a.inputIndex - b.inputIndex;
}

/** Lists `items` by leaf column, each column sorted by start, end, `order` and input order. */
export function computeAgenda<T extends TimetableItem = TimetableItem>(
  items: readonly T[],
  columnDefs: readonly ColumnDef[],
  options: ComputeAgendaOptions,
): AgendaResult<T> {
  const { parseTime, formatTimeRange } = resolveTimeAdapter(options.timeAdapter);
  const axisStart = parseTime(options.start);
  let axisEnd = parseTime(options.end);
  if (!Number.isFinite(axisStart) || !Number.isFinite(axisEnd)) {
    throw new RangeError("start and end must be finite");
  }
  if (axisEnd < axisStart && typeof options.end !== "number") axisEnd += MINUTES_PER_DAY;
  if (!(axisEnd > axisStart)) throw new RangeError("end must be after start");

  const { leaves } = flattenColumns(columnDefs, options.collapsedGroupIds);
  const nextDayOf = resolveNextDayColumn(leaves, options.nextDayColumn);
  const byColumn = new Map<string, SortableEntry<T>[]>(leaves.map((leaf) => [leaf.id, []]));
  const collapsedChildTargets = new Map<string, string>();
  for (const leaf of leaves) {
    if (!leaf.isCollapsedGroup) continue;
    for (const childId of leaf.collapsedChildIds ?? []) collapsedChildTargets.set(childId, leaf.id);
  }

  /** Adds [start, end) to one column, or returns false when the column is unknown or it misses the axis. */
  const add = (
    item: T,
    inputIndex: number,
    columnId: string,
    start: number,
    end: number,
    carriedOver: boolean,
  ): boolean => {
    const list = byColumn.get(columnId);
    if (!list || end <= axisStart || start >= axisEnd) return false;
    const timeLabel = formatTimeRange(start, end);
    list.push({ entry: { item, columnId, start, end, timeLabel, carriedOver }, inputIndex });
    return true;
  };

  const skipped: SkippedItem[] = [];
  const seenIds = new Set<string>();
  items.forEach((item, inputIndex) => {
    if (seenIds.has(item.id)) throw new Error(`Duplicate item id: "${item.id}"`);
    seenIds.add(item.id);
    if (item.order !== undefined && !Number.isFinite(item.order)) {
      throw new RangeError(`order must be a finite number (item "${item.id}" has ${item.order})`);
    }
    const columnId = byColumn.has(item.column) ? item.column : collapsedChildTargets.get(item.column);
    if (columnId === undefined) {
      skipped.push({ itemId: item.id, reason: "unknown-column" });
      return;
    }
    const [start, end] = normalizeItemMinutes(item, axisStart, axisEnd, parseTime);
    let placed = add(item, inputIndex, columnId, start, end, false);
    const carried = carryOverInterval(start, end, axisStart);
    const nextId = carried ? nextDayOf(columnId) : undefined;
    if (carried && nextId !== undefined) {
      placed = add(item, inputIndex, nextId, ...carried, true) || placed;
    }
    if (!placed) skipped.push({ itemId: item.id, reason: "out-of-range" });
  });

  const groups: AgendaGroup<T>[] = [];
  for (const column of leaves) {
    const list = byColumn.get(column.id) ?? [];
    if (list.length === 0 && !options.includeEmptyColumns) continue;
    groups.push({ column, entries: list.sort(compareEntries).map(({ entry }) => entry) });
  }
  return { groups, skipped };
}
