/**
 * A static month calendar grid model over timetable items: 7-column weeks (4 to 6 rows)
 * with items mapped by ISO date (`YYYY-MM-DD`) and sorted by start, end, `order`, and input order.
 */
import { normalizeItemMinutes } from "./layout.js";
import { resolveTimeAdapter, type TimeAdapter } from "./timeAdapter.js";
import type { ColumnDef, SkippedItem, TimeInput, TimetableItem } from "./types.js";

const MINUTES_PER_DAY = 24 * 60;
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export interface MonthGridEntry<T extends TimetableItem = TimetableItem> {
  readonly item: T;
  /** ISO date (`YYYY-MM-DD`) of the day cell containing this entry. */
  readonly date: string;
  /** Start in minutes on the axis. */
  readonly start: number;
  readonly end: number;
  /** `start` to `end`, formatted by the time adapter. */
  readonly timeLabel: string;
}

export interface MonthGridDay<T extends TimetableItem = TimetableItem> {
  /** ISO date (`YYYY-MM-DD`). */
  readonly date: string;
  readonly year: number;
  /** 1-indexed month (`1`–`12`). */
  readonly month: number;
  /** Day of month (`1`–`31`). */
  readonly day: number;
  /** Day of week (`0` = Sunday … `6` = Saturday). */
  readonly dayOfWeek: number;
  /** `true` when this date belongs to the target month; `false` for leading/trailing padding days. */
  readonly isCurrentMonth: boolean;
  /** `true` when `date === options.today`. */
  readonly isToday: boolean;
  readonly entries: readonly MonthGridEntry<T>[];
}

export interface MonthGridWeek<T extends TimetableItem = TimetableItem> {
  readonly weekIndex: number;
  readonly days: readonly MonthGridDay<T>[];
}

export interface ComputeMonthGridOptions<T extends TimetableItem = TimetableItem> {
  /** Target year (e.g. `2026`). Inferred from `today`, ISO `columns`, ISO `items`, or current date when omitted. */
  readonly year?: number;
  /** 1-indexed target month (`1`–`12`). Inferred alongside `year` when omitted. */
  readonly month?: number;
  /** First column of each week: `0` = Sunday (default), `1` = Monday. */
  readonly weekStartsOn?: 0 | 1;
  /** ISO date (`YYYY-MM-DD`) highlighted as today. */
  readonly today?: string;
  /** Axis start used for overnight normalization (default `0`). */
  readonly start?: TimeInput;
  /** Axis end used for overnight normalization (default `1440`). */
  readonly end?: TimeInput;
  readonly timeAdapter?: TimeAdapter;
  /** Custom ISO date (`YYYY-MM-DD`) resolver per item; defaults to `item.column` when it is an ISO date. */
  readonly getItemDate?: (item: T) => string | undefined;
}

export interface MonthGridResult<T extends TimetableItem = TimetableItem> {
  readonly year: number;
  readonly month: number;
  readonly weekStartsOn: 0 | 1;
  /** Ordered weekday indices (`0`–`6`) matching the 7 columns of each week. */
  readonly weekdays: readonly number[];
  readonly weeks: readonly MonthGridWeek<T>[];
  readonly skipped: readonly SkippedItem[];
}

interface SortableMonthEntry<T extends TimetableItem> {
  readonly entry: MonthGridEntry<T>;
  readonly inputIndex: number;
}

function parseIsoDate(
  value: string | undefined,
): { readonly year: number; readonly month: number; readonly day: number } | null {
  if (!value) return null;
  const match = ISO_DATE_RE.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) {
    return null;
  }
  return { year, month, day };
}

function formatIsoDate(year: number, month: number, day: number): string {
  const y = String(year).padStart(4, "0");
  const m = String(month).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function inferYearMonth<T extends TimetableItem>(
  items: readonly T[],
  columns: readonly ColumnDef[],
  options: ComputeMonthGridOptions<T>,
): { readonly year: number; readonly month: number } {
  const fromToday = parseIsoDate(options.today);
  if (fromToday) return { year: fromToday.year, month: fromToday.month };
  for (const col of columns) {
    const parsed = parseIsoDate(col.id);
    if (parsed) return { year: parsed.year, month: parsed.month };
    if (col.children) {
      for (const child of col.children) {
        const childParsed = parseIsoDate(child.id);
        if (childParsed) return { year: childParsed.year, month: childParsed.month };
      }
    }
  }
  for (const item of items) {
    const raw = options.getItemDate ? options.getItemDate(item) : item.column;
    const parsed = parseIsoDate(raw);
    if (parsed) return { year: parsed.year, month: parsed.month };
  }
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

function compareMonthEntries<T extends TimetableItem>(a: SortableMonthEntry<T>, b: SortableMonthEntry<T>): number {
  const byTime = a.entry.start - b.entry.start || a.entry.end - b.entry.end;
  if (byTime !== 0) return byTime;
  const ao = a.entry.item.order ?? Number.POSITIVE_INFINITY;
  const bo = b.entry.item.order ?? Number.POSITIVE_INFINITY;
  if (ao !== bo) return ao < bo ? -1 : 1;
  return a.inputIndex - b.inputIndex;
}

/** Builds a 7-column month calendar grid (4–6 weeks) grouping `items` by ISO date (`YYYY-MM-DD`). */
export function computeMonthGrid<T extends TimetableItem = TimetableItem>(
  items: readonly T[],
  columns: readonly ColumnDef[] = [],
  options: ComputeMonthGridOptions<T> = {},
): MonthGridResult<T> {
  const inferred =
    options.year === undefined || options.month === undefined ? inferYearMonth(items, columns, options) : null;
  const year = options.year ?? inferred?.year ?? 2000;
  const month = options.month ?? inferred?.month ?? 1;

  if (!Number.isInteger(year) || year < 1 || year > 9999) {
    throw new RangeError(`year must be an integer between 1 and 9999 (got ${year})`);
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError(`month must be an integer between 1 and 12 (got ${month})`);
  }

  const weekStartsOn: 0 | 1 = options.weekStartsOn === 1 ? 1 : 0;
  const weekdays = Array.from({ length: 7 }, (_, i) => (weekStartsOn + i) % 7);

  const { parseTime, formatTimeRange } = resolveTimeAdapter(options.timeAdapter);
  const axisStart = options.start === undefined ? 0 : parseTime(options.start);
  let axisEnd = options.end === undefined ? MINUTES_PER_DAY : parseTime(options.end);
  if (!Number.isFinite(axisStart) || !Number.isFinite(axisEnd)) {
    throw new RangeError("start and end must be finite");
  }
  if (axisEnd < axisStart && typeof options.end !== "number") axisEnd += MINUTES_PER_DAY;
  if (!(axisEnd > axisStart)) throw new RangeError("end must be after start");

  const firstOfMonth = new Date(Date.UTC(year, month - 1, 1));
  const firstDow = firstOfMonth.getUTCDay();
  const leadingDays = (firstDow - weekStartsOn + 7) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const totalCells = Math.ceil((leadingDays + daysInMonth) / 7) * 7;
  const weekCount = totalCells / 7;

  const byDate = new Map<string, SortableMonthEntry<T>[]>();
  const dayStubs: Omit<MonthGridDay<T>, "entries">[] = [];
  for (let i = 0; i < totalCells; i++) {
    const d = new Date(Date.UTC(year, month - 1, 1 - leadingDays + i));
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth() + 1;
    const day = d.getUTCDate();
    const iso = formatIsoDate(y, m, day);
    byDate.set(iso, []);
    dayStubs.push({
      date: iso,
      year: y,
      month: m,
      day,
      dayOfWeek: d.getUTCDay(),
      isCurrentMonth: y === year && m === month,
      isToday: options.today === iso,
    });
  }

  const skipped: SkippedItem[] = [];
  const seenIds = new Set<string>();
  items.forEach((item, inputIndex) => {
    if (seenIds.has(item.id)) throw new Error(`Duplicate item id: "${item.id}"`);
    seenIds.add(item.id);
    if (item.order !== undefined && !Number.isFinite(item.order)) {
      throw new RangeError(`order must be a finite number (item "${item.id}" has ${item.order})`);
    }
    const rawDate = options.getItemDate ? options.getItemDate(item) : item.column;
    const parsed = parseIsoDate(rawDate);
    if (!parsed) {
      skipped.push({ itemId: item.id, reason: "unknown-column" });
      return;
    }
    const iso = formatIsoDate(parsed.year, parsed.month, parsed.day);
    const bucket = byDate.get(iso);
    if (!bucket) {
      skipped.push({ itemId: item.id, reason: "out-of-range" });
      return;
    }
    const [start, end] = normalizeItemMinutes(item, axisStart, axisEnd, parseTime);
    const timeLabel = formatTimeRange(start, end);
    bucket.push({ entry: { item, date: iso, start, end, timeLabel }, inputIndex });
  });

  const weeks: MonthGridWeek<T>[] = [];
  for (let w = 0; w < weekCount; w++) {
    const days: MonthGridDay<T>[] = [];
    for (let d = 0; d < 7; d++) {
      const stub = dayStubs[w * 7 + d];
      if (!stub) continue;
      const list = byDate.get(stub.date) ?? [];
      days.push({
        ...stub,
        entries: list.sort(compareMonthEntries).map(({ entry }) => entry),
      });
    }
    weeks.push({ weekIndex: w, days });
  }

  return { year, month, weekStartsOn, weekdays, weeks, skipped };
}
