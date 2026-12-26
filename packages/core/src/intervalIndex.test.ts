import { describe, expect, it } from "vitest";
import { createIntervalIndex } from "./intervalIndex.js";
import type { ColumnDef, TimeInput, TimetableItem } from "./types.js";

const columns: ColumnDef[] = [{ id: "a" }, { id: "b" }];
const days: ColumnDef[] = [
  { id: "mon", children: [{ id: "mon-a" }, { id: "mon-b" }] },
  { id: "tue", children: [{ id: "tue-a" }, { id: "tue-b" }] },
];
const axis = { start: "00:00", end: 1440 } as const;

const item = (id: string, column: string, start: TimeInput, end: TimeInput, extra: Partial<TimetableItem> = {}) =>
  ({ id, column, start, end, ...extra }) satisfies TimetableItem;
const ids = (entries: readonly { item: TimetableItem }[]) => entries.map((entry) => entry.item.id);

describe("createIntervalIndex: basics", () => {
  const index = createIntervalIndex(
    [
      item("c", "a", "11:00", "12:00"),
      item("a", "a", "09:00", "10:00"),
      item("b", "a", "09:30", "10:30"),
      item("x", "b", "09:00", "10:00"),
    ],
    { columns, ...axis },
  );

  it("reports its size", () => {
    expect(index.size).toBe(4);
    expect(createIntervalIndex([], { columns, ...axis }).size).toBe(0);
  });

  it("returns overlapping entries of one column sorted by start, then end", () => {
    const found = index.query("a", "09:00", "12:00");
    expect(ids(found)).toEqual(["a", "b", "c"]);
    expect(found[0]).toMatchObject({ columnId: "a", start: 540, end: 600, carriedOver: false });
    expect(ids(index.query("a", "09:45", "10:00"))).toEqual(["a", "b"]);
    expect(ids(index.query("b", 0, 1440))).toEqual(["x"]);
  });

  it("sorts by end when starts are equal", () => {
    const tied = createIntervalIndex([item("long", "a", "09:00", "11:00"), item("short", "a", "09:00", "10:00")], {
      columns,
      ...axis,
    });
    expect(ids(tied.query("a", "09:00", "11:00"))).toEqual(["short", "long"]);
  });

  it("answers hasOverlap and countMaxOverlap", () => {
    expect(index.hasOverlap("a", "09:00", "09:15")).toBe(true);
    expect(index.hasOverlap("a", "12:00", "13:00")).toBe(false);
    expect(index.countMaxOverlap("a", "09:00", "12:00")).toBe(2);
    expect(index.countMaxOverlap("a", "09:00", "09:30")).toBe(1);
    expect(index.countMaxOverlap("a", "12:00", "13:00")).toBe(0);
  });

  it("accepts numeric query times", () => {
    expect(ids(index.query("a", 540, 570))).toEqual(["a"]);
  });

  it("leaves out items in unknown columns", () => {
    const withGhost = createIntervalIndex([item("g", "ghost", "09:00", "10:00")], { columns, ...axis });
    expect(withGhost.size).toBe(0);
  });
});

describe("createIntervalIndex: touching and empty ranges", () => {
  const index = createIntervalIndex([item("a", "a", "09:00", "10:00"), item("b", "a", "10:00", "11:00")], {
    columns,
    ...axis,
  });

  it("does not treat touching intervals as overlapping", () => {
    expect(ids(index.query("a", "09:00", "10:00"))).toEqual(["a"]);
    expect(ids(index.query("a", "10:00", "11:00"))).toEqual(["b"]);
    expect(ids(index.query("a", "08:00", "09:00"))).toEqual([]);
    expect(ids(index.query("a", "11:00", "12:00"))).toEqual([]);
    expect(index.hasOverlap("a", "10:00", "10:30")).toBe(true);
    expect(index.countMaxOverlap("a", "09:00", "11:00")).toBe(1);
    expect(ids(index.query("a", "09:59", "10:01"))).toEqual(["a", "b"]);
    expect(index.countMaxOverlap("a", "09:59", "10:01")).toBe(1);
  });

  it("returns nothing for empty queries, unknown columns and queries outside every item", () => {
    expect(index.query("a", "09:30", "09:30")).toEqual([]);
    expect(index.hasOverlap("a", "09:30", "09:30")).toBe(false);
    expect(index.countMaxOverlap("a", "09:30", "09:30")).toBe(0);
    expect(index.query("nope", 0, 1440)).toEqual([]);
    expect(index.hasOverlap("nope", 0, 1440)).toBe(false);
    expect(index.countMaxOverlap("nope", 0, 1440)).toBe(0);
    expect(index.query("a", "00:00", "08:00")).toEqual([]);
  });

  it("handles zero-length items", () => {
    const zero = createIntervalIndex([item("z", "a", "10:00", "10:00")], { columns, ...axis });
    expect(ids(zero.query("a", "09:30", "10:30"))).toEqual(["z"]);
    expect(zero.query("a", "10:00", "10:30")).toEqual([]);
    expect(zero.query("a", "09:00", "10:00")).toEqual([]);
    expect(zero.countMaxOverlap("a", "09:30", "10:30")).toBe(0);
  });
});

describe("createIntervalIndex: excludeId", () => {
  const index = createIntervalIndex([item("a", "a", "09:00", "10:00"), item("b", "a", "09:30", "10:30")], {
    columns,
    ...axis,
  });

  it("filters the excluded item out of every query", () => {
    expect(ids(index.query("a", "09:00", "11:00", { excludeId: "a" }))).toEqual(["b"]);
    expect(index.hasOverlap("a", "09:00", "09:20", { excludeId: "a" })).toBe(false);
    expect(index.hasOverlap("a", "09:00", "09:20", { excludeId: "b" })).toBe(true);
    expect(index.countMaxOverlap("a", "09:00", "11:00", { excludeId: "a" })).toBe(1);
    expect(index.countMaxOverlap("a", "09:00", "11:00", { excludeId: "zzz" })).toBe(2);
    expect(index.countMaxOverlap("a", "09:00", "11:00", {})).toBe(2);
  });
});

describe("createIntervalIndex: buffers", () => {
  const items = [item("a", "a", "10:00", "11:00", { bufferBefore: 15, bufferAfter: 30 })];

  it("ignores buffers by default", () => {
    const index = createIntervalIndex(items, { columns, ...axis });
    expect(index.hasOverlap("a", "09:40", "09:50")).toBe(false);
    expect(index.hasOverlap("a", "11:10", "11:20")).toBe(false);
    expect(index.query("a", "10:00", "11:00")[0]).toMatchObject({ start: 600, end: 660 });
  });

  it("widens items by bufferBefore and bufferAfter when includeBuffers is true", () => {
    const index = createIntervalIndex(items, { columns, ...axis, includeBuffers: true });
    expect(index.query("a", "10:00", "11:00")[0]).toMatchObject({ start: 585, end: 690 });
    expect(index.hasOverlap("a", "09:40", "09:50")).toBe(true);
    expect(index.hasOverlap("a", "11:10", "11:20")).toBe(true);
    expect(index.hasOverlap("a", "09:00", "09:45")).toBe(false);
    expect(index.hasOverlap("a", "09:00", "09:46")).toBe(true);
    expect(index.hasOverlap("a", "09:00", "09:30")).toBe(false);
    expect(index.hasOverlap("a", "11:30", "12:00")).toBe(false);
  });

  it("ignores negative, non-finite and missing buffers", () => {
    const index = createIntervalIndex(
      [
        item("neg", "a", "10:00", "11:00", { bufferBefore: -20, bufferAfter: -20 }),
        item("nan", "b", "10:00", "11:00", { bufferBefore: Number.NaN, bufferAfter: Number.POSITIVE_INFINITY }),
        item("zero", "b", "12:00", "13:00", { bufferBefore: 0 }),
        item("none", "b", "14:00", "15:00"),
      ],
      { columns, ...axis, includeBuffers: true },
    );
    expect(index.query("a", 0, 1440)[0]).toMatchObject({ start: 600, end: 660 });
    expect(index.query("b", 0, 1440).map(({ start, end }) => [start, end])).toEqual([
      [600, 660],
      [720, 780],
      [840, 900],
    ]);
  });

  it("carries buffered ends over midnight", () => {
    const source = [item("n", "mon-a", "23:00", 1440, { bufferAfter: 30 })];
    const index = createIntervalIndex(source, { columns: days, ...axis, includeBuffers: true });
    expect(index.size).toBe(2);
    expect(index.query("tue-a", "00:00", "01:00")[0]).toMatchObject({ start: 0, end: 30, carriedOver: true });
    expect(createIntervalIndex(source, { columns: days, ...axis }).size).toBe(1);
  });
});

describe("createIntervalIndex: overnight items and next-day carryover", () => {
  const overnight = [item("n", "mon-a", "22:00", "02:00")];

  it("carries an overnight item into the automatic next-day column", () => {
    const index = createIntervalIndex(overnight, { columns: days, ...axis });
    expect(index.size).toBe(2);
    const own = index.query("mon-a", "23:00", "23:30");
    expect(own[0]).toMatchObject({ columnId: "mon-a", start: 1320, end: 1560, carriedOver: false });
    const carried = index.query("tue-a", "00:00", "03:00");
    expect(carried).toHaveLength(1);
    expect(carried[0]).toMatchObject({ columnId: "tue-a", start: 0, end: 120, carriedOver: true });
    expect(index.hasOverlap("tue-a", "01:00", "01:30")).toBe(true);
    expect(index.hasOverlap("tue-a", "02:00", "03:00")).toBe(false);
    expect(index.hasOverlap("tue-b", 0, 1440)).toBe(false);
    expect(index.countMaxOverlap("tue-a", "00:00", "03:00")).toBe(1);
  });

  it("does not carry from the last day or when the item ends by midnight", () => {
    const last = createIntervalIndex([item("n", "tue-a", "22:00", "02:00")], { columns: days, ...axis });
    expect(last.size).toBe(1);
    const ends = createIntervalIndex([item("n", "mon-a", "22:00", 1440)], { columns: days, ...axis });
    expect(ends.size).toBe(1);
  });

  it("does not carry when nextDayColumn is false", () => {
    const index = createIntervalIndex(overnight, { columns: days, ...axis, nextDayColumn: false });
    expect(index.size).toBe(1);
    expect(index.query("tue-a", 0, 1440)).toEqual([]);
  });

  it("uses a custom nextDayColumn", () => {
    const index = createIntervalIndex(overnight, {
      columns: days,
      ...axis,
      nextDayColumn: (id) => (id === "mon-a" ? "tue-b" : undefined),
    });
    expect(ids(index.query("tue-b", "00:00", "03:00"))).toEqual(["n"]);
    expect(index.query("tue-a", "00:00", "03:00")).toEqual([]);
  });

  it("ignores a custom nextDayColumn that returns nothing or an unknown column", () => {
    const none = createIntervalIndex(overnight, { columns: days, ...axis, nextDayColumn: () => undefined });
    expect(none.size).toBe(1);
    const ghost = createIntervalIndex(overnight, { columns: days, ...axis, nextDayColumn: () => "ghost" });
    expect(ghost.size).toBe(1);
  });

  it("indexes an overnight item in a flat column without carryover", () => {
    const index = createIntervalIndex([item("n", "a", "22:00", "02:00")], { columns, ...axis });
    expect(index.size).toBe(1);
    expect(index.hasOverlap("a", "23:00", "23:30")).toBe(true);
  });
});

describe("createIntervalIndex: axis past midnight", () => {
  const index = createIntervalIndex(
    [
      item("late", "a", "23:00", "23:30"),
      item("early", "a", "00:30", "01:00"),
      item("span", "a", "23:30", "00:30"),
      item("bar", "b", "22:00", "02:00"),
    ],
    { columns, start: "22:00", end: "02:00" },
  );

  it("places items after midnight at the end of the axis", () => {
    expect(index.query("a", "00:30", "01:00")[0]).toMatchObject({ start: 1470, end: 1500 });
    expect(index.query("a", "23:00", "23:30")[0]).toMatchObject({ start: 1380, end: 1410 });
    expect(index.query("b", "22:00", "02:00")[0]).toMatchObject({ start: 1320, end: 1560 });
    expect(index.size).toBe(4);
  });

  it("normalizes query times onto the axis", () => {
    expect(ids(index.query("a", "00:00", "01:00"))).toEqual(["span", "early"]);
    expect(ids(index.query("a", "23:15", "23:45"))).toEqual(["late", "span"]);
    expect(index.hasOverlap("a", "01:00", "02:00")).toBe(false);
    expect(index.hasOverlap("a", "23:30", "23:45")).toBe(true);
    expect(index.countMaxOverlap("a", "22:00", "02:00")).toBe(1);
  });

  it("does not carry over on an axis that starts late in the evening", () => {
    const d = createIntervalIndex([item("n", "mon-a", "23:00", "01:00")], {
      columns: days,
      start: "22:00",
      end: "02:00",
    });
    expect(d.size).toBe(1);
  });
});

describe("createIntervalIndex: axis validation and custom parseTime", () => {
  it("throws RangeError for non-finite axes", () => {
    const parseTime = (input: TimeInput) => (input === "bad" ? Number.NaN : Number(input));
    expect(() => createIntervalIndex([], { columns, start: "bad", end: 10, parseTime })).toThrow(RangeError);
    expect(() => createIntervalIndex([], { columns, start: 0, end: "bad", parseTime })).toThrow(
      "start and end must be finite",
    );
  });

  it("throws RangeError when end is not after start", () => {
    expect(() => createIntervalIndex([], { columns, start: "09:00", end: "09:00" })).toThrow("end must be after start");
    expect(() => createIntervalIndex([], { columns, start: "10:00", end: 540 })).toThrow(RangeError);
  });

  it("wraps a string end before the start by a day", () => {
    expect(() => createIntervalIndex([], { columns, start: "10:00", end: "09:00" })).not.toThrow();
  });

  it("uses a custom parseTime for items and queries", () => {
    const parseTime = (input: TimeInput): number => {
      if (typeof input === "number") return input;
      const [hour, minute] = String(input).split("h");
      return Number(hour) * 60 + Number(minute);
    };
    const index = createIntervalIndex([item("a", "a", "9h00", "9h30")], {
      columns,
      start: "0h00",
      end: 1440,
      parseTime,
    });
    expect(ids(index.query("a", "9h15", "9h45"))).toEqual(["a"]);
    expect(index.hasOverlap("a", "9h30", "10h00")).toBe(false);
  });
});

describe("createIntervalIndex: nested long intervals (prefixMaxEnd)", () => {
  it("finds a long interval hidden behind many short ones", () => {
    const shorts = Array.from({ length: 20 }, (_, i) => item(`s${i}`, "a", i * 30 + 60, i * 30 + 90));
    const index = createIntervalIndex([item("long", "a", 0, 1200), ...shorts], { columns, ...axis });
    expect(ids(index.query("a", 900, 960))).toEqual(["long"]);
    expect(ids(index.query("a", 1250, 1300))).toEqual([]);
    expect(ids(index.query("a", 1199, 1201))).toEqual(["long"]);
    expect(index.hasOverlap("a", 1100, 1150)).toBe(true);
  });

  it("finds a nested interval among several enclosing ones", () => {
    const index = createIntervalIndex(
      [
        item("outer", "a", 0, 1000),
        item("mid", "a", 100, 800),
        item("inner", "a", 200, 300),
        item("tail", "a", 900, 950),
        item("far", "a", 1100, 1200),
      ],
      { columns, ...axis },
    );
    expect(ids(index.query("a", 250, 260))).toEqual(["outer", "mid", "inner"]);
    expect(ids(index.query("a", 850, 880))).toEqual(["outer"]);
    expect(ids(index.query("a", 920, 930))).toEqual(["outer", "tail"]);
    expect(ids(index.query("a", 1000, 1100))).toEqual([]);
    expect(index.countMaxOverlap("a", 0, 1440)).toBe(3);
  });

  it("stops scanning once nothing earlier can reach the query", () => {
    const index = createIntervalIndex(
      [item("a1", "a", 0, 10), item("a2", "a", 20, 30), item("a3", "a", 40, 50), item("a4", "a", 60, 70)],
      { columns, ...axis },
    );
    expect(index.query("a", 55, 58)).toEqual([]);
    expect(ids(index.query("a", 45, 65))).toEqual(["a3", "a4"]);
  });

  it("counts the peak of overlapping intervals within the query only", () => {
    const index = createIntervalIndex(
      [
        item("a", "a", 540, 720),
        item("b", "a", 600, 660),
        item("c", "a", 630, 690),
        item("d", "a", 720, 780),
        item("e", "a", 700, 700),
      ],
      { columns, ...axis },
    );
    expect(index.countMaxOverlap("a", 540, 780)).toBe(3);
    expect(index.countMaxOverlap("a", 660, 780)).toBe(2);
    expect(index.countMaxOverlap("a", 690, 780)).toBe(1);
    expect(index.countMaxOverlap("a", 540, 600)).toBe(1);
    expect(index.countMaxOverlap("a", 660, 690)).toBe(2);
    expect(index.countMaxOverlap("a", 720, 780)).toBe(1);
  });
});

describe("createIntervalIndex: large dataset", () => {
  const mulberry32 = (seed: number) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const random = mulberry32(20260101);
  const columnIds = ["a", "b", "c"];
  const startOf = (it: TimetableItem) => it.start as number;
  const endOf = (it: TimetableItem) => it.end as number;
  const items: TimetableItem[] = Array.from({ length: 2000 }, (_, i) => {
    const start = Math.floor(random() * 1380);
    const length = Math.floor(random() * Math.min(300, 1440 - start));
    return item(`i${i}`, columnIds[i % 3] as string, start, start + length);
  });
  const index = createIntervalIndex(items, { columns: [{ id: "a" }, { id: "b" }, { id: "c" }], ...axis });

  const naive = (columnId: string, start: number, end: number, excludeId?: string) =>
    items
      .filter(
        (it) => it.column === columnId && it.id !== excludeId && startOf(it) < end && endOf(it) > start && end > start,
      )
      .sort((a, b) => startOf(a) - startOf(b) || endOf(a) - endOf(b))
      .map((it) => it.id);

  const naivePeak = (columnId: string, start: number, end: number) => {
    let peak = 0;
    for (let minute = start; minute < end; minute++) {
      const count = items.filter((it) => it.column === columnId && startOf(it) <= minute && minute < endOf(it)).length;
      peak = Math.max(peak, count);
    }
    return peak;
  };

  it("indexes every item", () => {
    expect(index.size).toBe(2000);
  });

  it("matches a naive linear scan for random queries", () => {
    for (let q = 0; q < 300; q++) {
      const columnId = columnIds[q % 3] as string;
      const start = Math.floor(random() * 1400);
      const end = start + Math.floor(random() * 120);
      const options = q % 4 === 0 ? { excludeId: `i${Math.floor(random() * 2000)}` } : undefined;
      const expected = naive(columnId, start, end, options?.excludeId);
      expect(ids(index.query(columnId, start, end, options))).toEqual(expected);
      expect(index.hasOverlap(columnId, start, end, options)).toBe(expected.length > 0);
    }
  });

  it("matches a minute-by-minute scan for the peak overlap", () => {
    for (let q = 0; q < 25; q++) {
      const columnId = columnIds[q % 3] as string;
      const start = Math.floor(random() * 1300);
      const end = start + 1 + Math.floor(random() * 140);
      expect(index.countMaxOverlap(columnId, start, end)).toBe(naivePeak(columnId, start, end));
    }
  });
});
