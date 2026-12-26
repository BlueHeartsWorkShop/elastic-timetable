/**
 * A static interval index over timetable items, for fast overlap queries per leaf column.
 * Build it once per set of items; it does not follow later changes to them.
 */
import { flattenColumns } from "./columns.js";
import { carryOverInterval, normalizeItemMinutes, resolveNextDayColumn } from "./layout.js";
import { normalizeTimeInterval, toMinutes } from "./time.js";
import type { ColumnDef, NextDayColumnOption, TimeInput, TimetableItem } from "./types.js";

const MINUTES_PER_DAY = 24 * 60;

/** One indexed interval `[start, end)` of an item in a leaf column, in axis minutes. */
export interface IntervalIndexEntry<T extends TimetableItem = TimetableItem> {
  readonly item: T;
  readonly columnId: string;
  readonly start: number;
  readonly end: number;
  /** The part of an overnight item carried over into the next day's column. */
  readonly carriedOver: boolean;
}

export interface IntervalIndexOptions {
  readonly columns: readonly ColumnDef[];
  /** First time on the axis (inclusive). */
  readonly start: TimeInput;
  /** Last time on the axis (exclusive). */
  readonly end: TimeInput;
  readonly nextDayColumn?: NextDayColumnOption;
  /** Widens each item by its `bufferBefore` / `bufferAfter`. Defaults to `false`. */
  readonly includeBuffers?: boolean;
  /** Converts item, axis and query times to minutes since 00:00. Defaults to `toMinutes`. */
  readonly parseTime?: (input: TimeInput) => number;
}

export interface IntervalIndex<T extends TimetableItem = TimetableItem> {
  /** Entries overlapping `[start, end)`, sorted by start, then end. Touching endpoints do not overlap. */
  readonly query: (
    columnId: string,
    start: TimeInput,
    end: TimeInput,
    options?: { readonly excludeId?: string },
  ) => IntervalIndexEntry<T>[];
  readonly hasOverlap: (
    columnId: string,
    start: TimeInput,
    end: TimeInput,
    options?: { readonly excludeId?: string },
  ) => boolean;
  /** The largest number of entries running at the same moment within `[start, end)`. */
  readonly countMaxOverlap: (
    columnId: string,
    start: TimeInput,
    end: TimeInput,
    options?: { readonly excludeId?: string },
  ) => number;
  /** Number of indexed entries; a carried-over overnight part counts separately. */
  readonly size: number;
}

interface ColumnIndex<T extends TimetableItem> {
  readonly entries: readonly IntervalIndexEntry<T>[];
  readonly starts: Float64Array;
  readonly ends: Float64Array;
  /** `prefixMaxEnd[i]` is the largest end among entries `0..i`. */
  readonly prefixMaxEnd: Float64Array;
}

function buildColumnIndex<T extends TimetableItem>(entries: IntervalIndexEntry<T>[]): ColumnIndex<T> {
  entries.sort((a, b) => a.start - b.start || a.end - b.end);
  const starts = new Float64Array(entries.length);
  const ends = new Float64Array(entries.length);
  const prefixMaxEnd = new Float64Array(entries.length);
  let maxEnd = Number.NEGATIVE_INFINITY;
  entries.forEach((entry, i) => {
    maxEnd = Math.max(maxEnd, entry.end);
    starts[i] = entry.start;
    ends[i] = entry.end;
    prefixMaxEnd[i] = maxEnd;
  });
  return { entries, starts, ends, prefixMaxEnd };
}

/** The first position whose start is not before `value`. */
function lowerBound(starts: Float64Array, value: number): number {
  let low = 0;
  let high = starts.length;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if ((starts[mid] ?? Number.POSITIVE_INFINITY) < value) low = mid + 1;
    else high = mid;
  }
  return low;
}

function bufferMinutes(value: number | undefined): number {
  return value !== undefined && Number.isFinite(value) && value > 0 ? value : 0;
}

/** Indexes `items` by leaf column. Items in unknown columns are left out. */
export function createIntervalIndex<T extends TimetableItem = TimetableItem>(
  items: readonly T[],
  options: IntervalIndexOptions,
): IntervalIndex<T> {
  const parseTime = options.parseTime ?? toMinutes;
  const axisStart = parseTime(options.start);
  let axisEnd = parseTime(options.end);
  if (!Number.isFinite(axisStart) || !Number.isFinite(axisEnd)) {
    throw new RangeError("start and end must be finite");
  }
  if (axisEnd < axisStart && typeof options.end !== "number") axisEnd += MINUTES_PER_DAY;
  if (!(axisEnd > axisStart)) throw new RangeError("end must be after start");

  const { leaves } = flattenColumns(options.columns);
  const nextDayOf = resolveNextDayColumn(leaves, options.nextDayColumn);
  const grouped = new Map<string, IntervalIndexEntry<T>[]>(leaves.map((leaf) => [leaf.id, []]));

  for (const item of items) {
    const list = grouped.get(item.column);
    if (!list) continue;
    let [start, end] = normalizeItemMinutes(item, axisStart, axisEnd, parseTime);
    if (options.includeBuffers) {
      start -= bufferMinutes(item.bufferBefore);
      end += bufferMinutes(item.bufferAfter);
    }
    list.push({ item, columnId: item.column, start, end, carriedOver: false });

    const carried = carryOverInterval(start, end, axisStart);
    if (!carried) continue;
    const nextId = nextDayOf(item.column);
    if (nextId === undefined) continue;
    grouped.get(nextId)?.push({ item, columnId: nextId, start: carried[0], end: carried[1], carriedOver: true });
  }

  const columns = new Map<string, ColumnIndex<T>>();
  let size = 0;
  for (const [columnId, entries] of grouped) {
    size += entries.length;
    columns.set(columnId, buildColumnIndex(entries));
  }

  const search = (
    columnId: string,
    start: number,
    end: number,
    excludeId: string | undefined,
  ): IntervalIndexEntry<T>[] => {
    const column = columns.get(columnId);
    if (!column || end <= start) return [];
    const found: IntervalIndexEntry<T>[] = [];
    // Nothing at or before `i` can reach the query once the prefix maximum ends by its start.
    for (let i = lowerBound(column.starts, end) - 1; i >= 0 && (column.prefixMaxEnd[i] ?? start) > start; i--) {
      const entry = column.entries[i];
      if (entry && (column.ends[i] ?? start) > start && entry.item.id !== excludeId) found.push(entry);
    }
    return found.reverse();
  };

  const normalize = (start: TimeInput, end: TimeInput): [number, number] =>
    normalizeTimeInterval(start, end, axisStart, axisEnd, parseTime);

  const query: IntervalIndex<T>["query"] = (columnId, start, end, queryOptions) =>
    search(columnId, ...normalize(start, end), queryOptions?.excludeId);

  return {
    query,
    hasOverlap: (columnId, start, end, queryOptions) => query(columnId, start, end, queryOptions).length > 0,
    countMaxOverlap: (columnId, start, end, queryOptions) => {
      const [qStart, qEnd] = normalize(start, end);
      const events: [time: number, delta: number][] = [];
      for (const entry of search(columnId, qStart, qEnd, queryOptions?.excludeId)) {
        const from = Math.max(entry.start, qStart);
        const to = Math.min(entry.end, qEnd);
        if (to > from) events.push([from, 1], [to, -1]);
      }
      // Ends come before starts at the same time, so touching intervals do not count as overlapping.
      events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      let running = 0;
      let peak = 0;
      for (const [, delta] of events) {
        running += delta;
        peak = Math.max(peak, running);
      }
      return peak;
    },
    size,
  };
}
