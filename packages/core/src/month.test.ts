import { describe, expect, it } from "vitest";
import { computeMonthGrid } from "./month.js";
import type { ColumnDef, TimetableItem } from "./types.js";

interface TestItem extends TimetableItem {
  readonly title: string;
  readonly date?: string;
}

describe("computeMonthGrid", () => {
  it("builds a Sunday-first month grid with leading/trailing padding days and today flag", () => {
    // 2026-12-01 is Tuesday (dayOfWeek = 2), 31 days -> 2 leading + 31 = 33 -> 5 weeks (35 cells)
    const result = computeMonthGrid([], [], { year: 2026, month: 12, today: "2026-12-27" });
    expect(result.year).toBe(2026);
    expect(result.month).toBe(12);
    expect(result.weekStartsOn).toBe(0);
    expect(result.weekdays).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(result.weeks).toHaveLength(5);
    expect(result.weeks[0]?.days[0]).toMatchObject({
      date: "2026-11-29",
      isCurrentMonth: false,
      isToday: false,
    });
    expect(result.weeks[0]?.days[2]).toMatchObject({
      date: "2026-12-01",
      day: 1,
      dayOfWeek: 2,
      isCurrentMonth: true,
    });
    const todayCell = result.weeks.flatMap((w) => w.days).find((d) => d.date === "2026-12-27");
    expect(todayCell?.isToday).toBe(true);
    expect(result.weeks[4]?.days[6]).toMatchObject({
      date: "2027-01-02",
      isCurrentMonth: false,
    });
  });

  it("supports Monday-first weeks and exact 4-week February", () => {
    // 2021-02-01 is Monday, 28 days -> exact 4 weeks when weekStartsOn = 1
    const result = computeMonthGrid([], [], { year: 2021, month: 2, weekStartsOn: 1 });
    expect(result.weekdays).toEqual([1, 2, 3, 4, 5, 6, 0]);
    expect(result.weeks).toHaveLength(4);
    expect(result.weeks[0]?.days[0]?.date).toBe("2021-02-01");
    expect(result.weeks[3]?.days[6]?.date).toBe("2021-02-28");
  });

  it("maps items by ISO column id, sorts by start, end, order, and input order, and reports skipped items", () => {
    const items: TestItem[] = [
      { id: "late", column: "2026-12-10", start: "14:00", end: "15:00", title: "Late" },
      { id: "early-b", column: "2026-12-10", start: "09:00", end: "10:00", order: 2, title: "B" },
      { id: "early-a", column: "2026-12-10", start: "09:00", end: "10:00", order: 1, title: "A" },
      { id: "early-shorter", column: "2026-12-10", start: "09:00", end: "09:30", title: "Short" },
      { id: "early-tie-1", column: "2026-12-10", start: "09:00", end: "10:00", title: "Tie 1" },
      { id: "early-tie-2", column: "2026-12-10", start: "09:00", end: "10:00", title: "Tie 2" },
      { id: "bad-date", column: "room-a", start: "09:00", end: "10:00", title: "Non-ISO" },
      { id: "invalid-cal", column: "2026-02-30", start: "09:00", end: "10:00", title: "Invalid" },
      { id: "other-month", column: "2026-05-01", start: "09:00", end: "10:00", title: "Out of grid" },
    ];
    const result = computeMonthGrid(items, [], { year: 2026, month: 12 });
    const dec10 = result.weeks.flatMap((w) => w.days).find((d) => d.date === "2026-12-10");
    expect(dec10?.entries.map((e) => e.item.id)).toEqual([
      "early-shorter",
      "early-a",
      "early-b",
      "early-tie-1",
      "early-tie-2",
      "late",
    ]);
    expect(dec10?.entries[0]?.timeLabel).toBe("09:00–09:30");
    expect(result.skipped).toEqual([
      { itemId: "bad-date", reason: "unknown-column" },
      { itemId: "invalid-cal", reason: "unknown-column" },
      { itemId: "other-month", reason: "out-of-range" },
    ]);
  });

  it("infers year and month from today, columns (including group children), items, or current date", () => {
    expect(computeMonthGrid([], [], { today: "2025-07-04" })).toMatchObject({ year: 2025, month: 7 });

    const flatCols: ColumnDef[] = [{ id: "2024-03-15", label: "15" }];
    expect(computeMonthGrid([], flatCols)).toMatchObject({ year: 2024, month: 3 });

    const groupCols: ColumnDef[] = [{ id: "week", label: "Week", children: [{ id: "2023-11-08", label: "8" }] }];
    expect(computeMonthGrid([], groupCols)).toMatchObject({ year: 2023, month: 11 });

    const items: TestItem[] = [
      { id: "1", column: "room-1", date: "2022-08-20", start: "10:00", end: "11:00", title: "X" },
    ];
    const viaGetDate = computeMonthGrid(items, [], { getItemDate: (it) => it.date });
    expect(viaGetDate).toMatchObject({ year: 2022, month: 8 });
    const aug20 = viaGetDate.weeks.flatMap((w) => w.days).find((d) => d.date === "2022-08-20");
    expect(aug20?.entries).toHaveLength(1);

    const fallback = computeMonthGrid([], []);
    const now = new Date();
    expect(fallback.year).toBe(now.getFullYear());
    expect(fallback.month).toBe(now.getMonth() + 1);
  });

  it("supports custom timeAdapter and overnight axis bounds", () => {
    const items: TestItem[] = [{ id: "night", column: "2026-12-01", start: "22:00", end: "02:00", title: "Shift" }];
    const result = computeMonthGrid(items, [], {
      year: 2026,
      month: 12,
      start: "20:00",
      end: "06:00",
      timeAdapter: {
        formatTime: (m) => `${m}m`,
        formatTimeRange: (s, e) => `${s}..${e}`,
      },
    });
    const dec1 = result.weeks.flatMap((w) => w.days).find((d) => d.date === "2026-12-01");
    expect(dec1?.entries[0]).toMatchObject({ start: 1320, end: 1560, timeLabel: "1320..1560" });
  });

  it("throws on invalid year, month, axis bounds, duplicate ids, or non-finite order", () => {
    expect(() => computeMonthGrid([], [], { year: 0, month: 1 })).toThrow(RangeError);
    expect(() => computeMonthGrid([], [], { year: 2026, month: 13 })).toThrow(RangeError);
    expect(() => computeMonthGrid([], [], { year: 2026, month: 1, start: Number.NaN })).toThrow(RangeError);
    expect(() => computeMonthGrid([], [], { year: 2026, month: 1, start: 600, end: 500 })).toThrow(RangeError);
    expect(() =>
      computeMonthGrid(
        [
          { id: "dup", column: "2026-12-01", start: "09:00", end: "10:00" },
          { id: "dup", column: "2026-12-01", start: "10:00", end: "11:00" },
        ],
        [],
        { year: 2026, month: 12 },
      ),
    ).toThrow(/Duplicate item id/);
    expect(() =>
      computeMonthGrid(
        [{ id: "bad-order", column: "2026-12-01", start: "09:00", end: "10:00", order: Number.POSITIVE_INFINITY }],
        [],
        { year: 2026, month: 12 },
      ),
    ).toThrow(RangeError);
  });
});
