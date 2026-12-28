import { flattenColumns } from "./columns.js";
import { carryOverInterval, normalizeItemMinutes, resolveNextDayColumn } from "./layout.js";
import type { BackgroundRange, BackgroundRangeKind } from "./ranges.js";
import { formatMinutes, normalizeTimeInterval, toMinutes } from "./time.js";
import type { ColumnDef, LeafColumn, NextDayColumnOption, TimeInput, TimetableItem } from "./types.js";

const MINUTES_PER_DAY = 24 * 60;

export interface AvailableSlot {
  readonly columnId: string;
  readonly start: number;
  readonly end: number;
  readonly startLabel: string;
  readonly endLabel: string;
}

export interface FindAvailableSlotsOptions<T extends TimetableItem = TimetableItem> {
  readonly columns: readonly ColumnDef[];
  readonly items: readonly T[];
  readonly start: TimeInput;
  readonly end: TimeInput;
  readonly step: number;
  readonly duration: number;
  readonly columnIds?: readonly string[];
  readonly nextDayColumn?: NextDayColumnOption;
  readonly backgroundRanges?: readonly BackgroundRange[];
  readonly blockedKinds?: readonly BackgroundRangeKind[];
  readonly isCellDisabled?: (column: LeafColumn, rowMinutes: number) => boolean;
  readonly includeBuffers?: boolean;
  readonly requestBufferBefore?: number;
  readonly requestBufferAfter?: number;
  readonly maxOverlap?: number;
  readonly after?: TimeInput;
  readonly limit?: number;
  readonly parseTime?: (input: TimeInput) => number;
  readonly formatTime?: (minutes: number) => string;
}

interface Interval {
  readonly start: number;
  readonly end: number;
}

interface ColumnAvailability {
  readonly column: LeafColumn;
  readonly items: Interval[];
  readonly blocked: Interval[];
}

interface BusyColumn {
  readonly column: LeafColumn;
  /** Sorted, disjoint intervals in which no request may fall. */
  readonly busy: readonly Interval[];
  /** First interval in `busy` that may still overlap; only moves forward as request starts ascend. */
  cursor: number;
}

function positiveBuffer(value: number | undefined): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 0;
}

/** Blocked ranges plus the stretches where more than `limit` items run at once, merged into disjoint intervals. */
function busyIntervals(items: readonly Interval[], blocked: readonly Interval[], limit: number): Interval[] {
  // `start < end` also drops intervals with NaN bounds, which can never overlap a request.
  const forbidden = blocked.filter((range) => range.start < range.end);

  if (limit !== Number.POSITIVE_INFINITY) {
    const points: { time: number; delta: number }[] = [];
    for (const item of items) {
      if (!(item.start < item.end)) continue;
      points.push({ time: item.start, delta: 1 }, { time: item.end, delta: -1 });
    }
    // End points sort before starts at the same time so touching intervals never overlap.
    points.sort((a, b) => a.time - b.time || a.delta - b.delta);
    let count = 0;
    let busyStart: number | undefined;
    for (const point of points) {
      count += point.delta;
      if (count > limit) {
        busyStart ??= point.time;
      } else if (busyStart !== undefined) {
        forbidden.push({ start: busyStart, end: point.time });
        busyStart = undefined;
      }
    }
  }

  forbidden.sort((a, b) => a.start - b.start);
  const merged: Interval[] = [];
  for (const range of forbidden) {
    const last = merged[merged.length - 1];
    if (last && range.start <= last.end) {
      if (range.end > last.end) merged[merged.length - 1] = { start: last.start, end: range.end };
    } else {
      merged.push(range);
    }
  }
  return merged;
}

/** Finds contiguous, conflict-free slots of `duration` minutes on the timetable axis. */
export function findAvailableSlots<T extends TimetableItem>(options: FindAvailableSlotsOptions<T>): AvailableSlot[] {
  const { duration, step } = options;
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new RangeError(`duration must be positive and finite (got ${duration})`);
  }
  if (!Number.isFinite(step) || step <= 0) {
    throw new RangeError(`step must be positive and finite (got ${step})`);
  }

  const parseTime = options.parseTime ?? toMinutes;
  const formatTime = options.formatTime ?? formatMinutes;
  const axisStart = parseTime(options.start);
  let axisEnd = parseTime(options.end);
  if (!Number.isFinite(axisStart) || !Number.isFinite(axisEnd)) {
    throw new RangeError("start and end must be finite");
  }
  if (axisEnd < axisStart && typeof options.end !== "number") axisEnd += MINUTES_PER_DAY;
  if (!(axisEnd > axisStart)) throw new RangeError("end must be after start");
  const rowCount = Math.ceil((axisEnd - axisStart) / step);
  if (rowCount > 100_000) throw new RangeError("slot search row count must not exceed 100,000");

  const rawLimit = options.limit;
  const limit =
    rawLimit === undefined
      ? Number.POSITIVE_INFINITY
      : Number.isFinite(rawLimit)
        ? Math.max(0, Math.floor(rawLimit))
        : rawLimit === Number.POSITIVE_INFINITY
          ? Number.POSITIVE_INFINITY
          : 0;
  if (limit <= 0) return [];

  const { leaves } = flattenColumns(options.columns);
  const selectedIds = options.columnIds ? new Set(options.columnIds) : undefined;
  const allStates: ColumnAvailability[] = leaves.map((column) => ({ column, items: [], blocked: [] }));
  const states = selectedIds ? allStates.filter(({ column }) => selectedIds.has(column.id)) : allStates;
  if (states.length === 0) return [];

  const availability = new Map(allStates.map((state) => [state.column.id, state]));
  const nextDayOf = resolveNextDayColumn(leaves, options.nextDayColumn);
  const includeBuffers = options.includeBuffers ?? true;

  for (const item of options.items) {
    const state = availability.get(item.column);
    if (!state) continue;
    const [s, e] = normalizeItemMinutes(item, axisStart, axisEnd, parseTime);
    const before = includeBuffers ? positiveBuffer(item.bufferBefore) : 0;
    const after = includeBuffers ? positiveBuffer(item.bufferAfter) : 0;
    const interval = { start: s - before, end: e + after };
    if (interval.end <= interval.start) continue;
    state.items.push(interval);
    const carried = carryOverInterval(interval.start, interval.end, axisStart);
    if (carried) {
      const nextId = nextDayOf(item.column);
      if (nextId !== undefined) {
        availability.get(nextId)?.items.push({ start: carried[0], end: carried[1] });
      }
    }
  }

  const blockedKinds = new Set(options.blockedKinds ?? ["blocked"]);
  for (const range of options.backgroundRanges ?? []) {
    const kind = range.kind ?? "custom";
    const blocked = range.disabled ?? blockedKinds.has(kind);
    if (!blocked) continue;
    const [s, e] = normalizeTimeInterval(range.start, range.end, axisStart, axisEnd, parseTime);
    if (e <= s) continue;

    let targets: ColumnAvailability[];
    if (range.column === undefined) {
      targets = states;
    } else if (typeof range.column === "string") {
      const state = availability.get(range.column);
      targets = state ? [state] : [];
    } else {
      const ids = new Set(range.column);
      targets = states.filter((state) => ids.has(state.column.id));
    }
    for (const target of targets) {
      target.blocked.push({ start: s, end: e });
    }
  }

  const requestBefore = positiveBuffer(options.requestBufferBefore);
  const requestAfter = positiveBuffer(options.requestBufferAfter);
  const rawMaxOverlap = options.maxOverlap ?? 0;
  const maxOverlap =
    rawMaxOverlap === Number.POSITIVE_INFINITY
      ? Number.POSITIVE_INFINITY
      : Number.isFinite(rawMaxOverlap)
        ? Math.max(0, rawMaxOverlap)
        : 0;

  let after = options.after === undefined ? Number.NEGATIVE_INFINITY : parseTime(options.after);
  if (after < axisStart && after + MINUTES_PER_DAY <= axisEnd) after += MINUTES_PER_DAY;

  const maxStart = axisEnd - duration;
  const slots: AvailableSlot[] = [];
  const busyColumns: BusyColumn[] = states.map(({ column, items, blocked }) => ({
    column,
    busy: busyIntervals(items, blocked, maxOverlap),
    cursor: 0,
  }));

  for (let i = 0; slots.length < limit; i++) {
    const start = axisStart + i * step;
    if (start > maxStart + 1e-9) break;
    if (start < after) continue;
    const end = start + duration;
    const requestStart = start - requestBefore;
    const requestEnd = end + requestAfter;

    for (const state of busyColumns) {
      const { column, busy } = state;
      while ((busy[state.cursor]?.end ?? Number.POSITIVE_INFINITY) <= requestStart) state.cursor++;
      const next = busy[state.cursor];
      if (next && next.start < requestEnd) continue;

      if (options.isCellDisabled) {
        const firstRow = Math.max(0, Math.floor((requestStart - axisStart) / step));
        const lastRow = Math.min(rowCount - 1, Math.ceil((requestEnd - axisStart) / step) - 1);
        let disabled = false;
        for (let row = firstRow; row <= lastRow; row++) {
          if (options.isCellDisabled(column, axisStart + row * step)) {
            disabled = true;
            break;
          }
        }
        if (disabled) continue;
      }

      slots.push({
        columnId: column.id,
        start,
        end,
        startLabel: formatTime(start),
        endLabel: formatTime(end),
      });
      if (slots.length >= limit) break;
    }
  }

  return slots;
}
