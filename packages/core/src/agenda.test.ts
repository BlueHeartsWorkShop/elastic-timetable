import { describe, expect, it } from "vitest";
import { computeAgenda } from "./agenda.js";
import type { TimeAdapter } from "./timeAdapter.js";
import type { ColumnDef, TimeInput, TimetableItem } from "./types.js";

const columns: ColumnDef[] = [{ id: "a" }, { id: "b" }, { id: "c" }];
const days: ColumnDef[] = [
  { id: "mon", children: [{ id: "mon-a" }, { id: "mon-b" }] },
  { id: "tue", children: [{ id: "tue-a" }, { id: "tue-b" }] },
];
const axis = { start: "09:00", end: "18:00" } as const;
const fullDay = { start: "00:00", end: 1440 } as const;

const item = (id: string, column: string, start: TimeInput, end: TimeInput, extra: Partial<TimetableItem> = {}) =>
  ({ id, column, start, end, ...extra }) satisfies TimetableItem;
const entryIds = (result: ReturnType<typeof computeAgenda>, columnId: string) =>
  result.groups.find((group) => group.column.id === columnId)?.entries.map((entry) => entry.item.id);

describe("computeAgenda: grouping and labels", () => {
  it("groups items by leaf column in column order", () => {
    const result = computeAgenda(
      [item("1", "c", "10:00", "11:00"), item("2", "a", "09:00", "10:00"), item("3", "c", "09:00", "09:30")],
      columns,
      axis,
    );
    expect(result.groups.map((group) => group.column.id)).toEqual(["a", "c"]);
    expect(entryIds(result, "a")).toEqual(["2"]);
    expect(entryIds(result, "c")).toEqual(["3", "1"]);
    expect(result.skipped).toEqual([]);
  });

  it("describes each entry with minutes and a time label", () => {
    const [entry] = computeAgenda([item("1", "a", "09:30", "10:45")], columns, axis).groups[0]?.entries ?? [];
    expect(entry).toMatchObject({ columnId: "a", start: 570, end: 645, timeLabel: "09:30–10:45", carriedOver: false });
    expect(entry?.item.id).toBe("1");
  });

  it("returns no groups for no items", () => {
    expect(computeAgenda([], columns, axis)).toEqual({ groups: [], skipped: [] });
  });

  it("accepts numeric times", () => {
    const result = computeAgenda([item("1", "a", 600, 660)], columns, { start: 540, end: 1080 });
    expect(result.groups[0]?.entries[0]).toMatchObject({ start: 600, end: 660, timeLabel: "10:00–11:00" });
  });
});

describe("computeAgenda: includeEmptyColumns", () => {
  const items = [item("1", "b", "10:00", "11:00")];

  it("omits empty columns by default", () => {
    const result = computeAgenda(items, columns, axis);
    expect(result.groups.map((group) => group.column.id)).toEqual(["b"]);
    expect(computeAgenda(items, columns, { ...axis, includeEmptyColumns: false }).groups).toHaveLength(1);
  });

  it("lists every leaf column in order when includeEmptyColumns is true", () => {
    const result = computeAgenda(items, columns, { ...axis, includeEmptyColumns: true });
    expect(result.groups.map((group) => group.column.id)).toEqual(["a", "b", "c"]);
    expect(result.groups[0]?.entries).toEqual([]);
    expect(result.groups[1]?.entries).toHaveLength(1);
    expect(computeAgenda([], columns, { ...axis, includeEmptyColumns: true }).groups).toHaveLength(3);
  });
});

describe("computeAgenda: sorting", () => {
  it("sorts by start, then end, then order, then input order", () => {
    const result = computeAgenda(
      [
        item("late", "a", "11:00", "12:00"),
        item("long", "a", "09:00", "11:00"),
        item("short", "a", "09:00", "10:00"),
        item("unordered", "a", "13:00", "14:00"),
        item("o2", "a", "13:00", "14:00", { order: 2 }),
        item("o1", "a", "13:00", "14:00", { order: 1 }),
        item("o1-later", "a", "13:00", "14:00", { order: 1 }),
        item("neg", "a", "13:00", "14:00", { order: -1 }),
      ],
      columns,
      axis,
    );
    expect(entryIds(result, "a")).toEqual(["short", "long", "late", "neg", "o1", "o1-later", "o2", "unordered"]);
  });

  it("keeps input order for items with equal times and no order", () => {
    const result = computeAgenda(
      [item("z", "a", "10:00", "11:00"), item("y", "a", "10:00", "11:00"), item("x", "a", "10:00", "11:00")],
      columns,
      axis,
    );
    expect(entryIds(result, "a")).toEqual(["z", "y", "x"]);
  });

  it("sorts an unordered item after an ordered one regardless of input order", () => {
    const result = computeAgenda(
      [item("none", "a", "10:00", "11:00"), item("ordered", "a", "10:00", "11:00", { order: 5 })],
      columns,
      axis,
    );
    expect(entryIds(result, "a")).toEqual(["ordered", "none"]);
    const reversed = computeAgenda(
      [item("ordered", "a", "10:00", "11:00", { order: 5 }), item("none", "a", "10:00", "11:00")],
      columns,
      axis,
    );
    expect(entryIds(reversed, "a")).toEqual(["ordered", "none"]);
  });
});

describe("computeAgenda: collapsed groups", () => {
  const nested: ColumnDef[] = [
    {
      id: "g",
      collapsible: true,
      children: [{ id: "g1" }, { id: "g2" }],
    },
    { id: "solo" },
  ];

  it("keeps child columns when the group is expanded", () => {
    const result = computeAgenda([item("1", "g1", "10:00", "11:00")], nested, axis);
    expect(result.groups.map((group) => group.column.id)).toEqual(["g1"]);
    expect(result.groups[0]?.column.isCollapsedGroup).toBeFalsy();
  });

  it("routes child items to the summary column of a collapsed group", () => {
    const result = computeAgenda(
      [item("2", "g2", "11:00", "12:00"), item("1", "g1", "10:00", "11:00"), item("3", "solo", "09:00", "10:00")],
      nested,
      { ...axis, collapsedGroupIds: ["g"] },
    );
    expect(result.groups.map((group) => group.column.id)).toEqual(["g", "solo"]);
    expect(result.groups[0]?.column.isCollapsedGroup).toBe(true);
    expect(entryIds(result, "g")).toEqual(["1", "2"]);
    expect(result.groups[0]?.entries.every((entry) => entry.columnId === "g")).toBe(true);
    expect(result.skipped).toEqual([]);
  });

  it("accepts items placed directly on the collapsed group id", () => {
    const result = computeAgenda([item("1", "g", "10:00", "11:00")], nested, { ...axis, collapsedGroupIds: ["g"] });
    expect(entryIds(result, "g")).toEqual(["1"]);
  });

  it("reports child column items as unknown while the group is not collapsed", () => {
    const result = computeAgenda([item("1", "g", "10:00", "11:00")], nested, axis);
    expect(result.skipped).toEqual([{ itemId: "1", reason: "unknown-column" }]);
  });
});

describe("computeAgenda: overnight items and carryover", () => {
  const overnight = [item("n", "mon-a", "22:00", "02:00")];

  it("lists the carried-over part in the next-day column", () => {
    const result = computeAgenda(overnight, days, { ...fullDay, includeEmptyColumns: true });
    expect(result.groups.map((group) => group.column.id)).toEqual(["mon-a", "mon-b", "tue-a", "tue-b"]);
    expect(result.groups[0]?.entries[0]).toMatchObject({
      columnId: "mon-a",
      start: 1320,
      end: 1560,
      timeLabel: "22:00–02:00",
      carriedOver: false,
    });
    expect(result.groups[2]?.entries[0]).toMatchObject({
      columnId: "tue-a",
      start: 0,
      end: 120,
      timeLabel: "00:00–02:00",
      carriedOver: true,
    });
    expect(result.groups[1]?.entries).toEqual([]);
    expect(result.skipped).toEqual([]);
  });

  it("does not carry over when nextDayColumn is false or the day is the last one", () => {
    const off = computeAgenda(overnight, days, { ...fullDay, nextDayColumn: false });
    expect(off.groups.map((group) => group.column.id)).toEqual(["mon-a"]);
    const last = computeAgenda([item("n", "tue-a", "22:00", "02:00")], days, fullDay);
    expect(last.groups.map((group) => group.column.id)).toEqual(["tue-a"]);
  });

  it("uses a custom nextDayColumn", () => {
    const result = computeAgenda(overnight, days, {
      ...fullDay,
      nextDayColumn: (id) => (id === "mon-a" ? "tue-b" : undefined),
    });
    expect(result.groups.map((group) => group.column.id)).toEqual(["mon-a", "tue-b"]);
    expect(result.groups[1]?.entries[0]?.carriedOver).toBe(true);
  });

  it("ignores a custom nextDayColumn pointing at an unknown column", () => {
    const result = computeAgenda(overnight, days, { ...fullDay, nextDayColumn: () => "ghost" });
    expect(result.groups.map((group) => group.column.id)).toEqual(["mon-a"]);
    expect(result.skipped).toEqual([]);
  });

  it("keeps an item whose own part is off the axis but whose carried part is on it", () => {
    const result = computeAgenda(overnight, days, { start: "00:00", end: 1200 });
    expect(result.groups.map((group) => group.column.id)).toEqual(["tue-a"]);
    expect(result.groups[0]?.entries[0]?.carriedOver).toBe(true);
    expect(result.skipped).toEqual([]);
  });

  it("skips an off-axis overnight item when its carry target is unknown", () => {
    const result = computeAgenda(overnight, days, { start: "00:00", end: 1200, nextDayColumn: () => "ghost" });
    expect(result.groups).toEqual([]);
    expect(result.skipped).toEqual([{ itemId: "n", reason: "out-of-range" }]);
  });

  it("handles an axis that runs past midnight", () => {
    const result = computeAgenda([item("late", "a", "23:00", "23:30"), item("early", "a", "00:30", "01:00")], columns, {
      start: "22:00",
      end: "02:00",
    });
    expect(entryIds(result, "a")).toEqual(["late", "early"]);
    expect(result.groups[0]?.entries[1]).toMatchObject({ start: 1470, end: 1500, timeLabel: "00:30–01:00" });
  });
});

describe("computeAgenda: time adapter", () => {
  it("formats labels with formatTimeRange", () => {
    const timeAdapter: TimeAdapter = { formatTime: (m) => `t${m}`, formatTimeRange: (s, e) => `${s}~${e}` };
    const result = computeAgenda([item("1", "a", "09:00", "10:00")], columns, { ...axis, timeAdapter });
    expect(result.groups[0]?.entries[0]?.timeLabel).toBe("540~600");
  });

  it("joins formatTime results when there is no formatTimeRange", () => {
    const result = computeAgenda([item("1", "a", "09:00", "10:00")], columns, {
      ...axis,
      timeAdapter: { formatTime: (m) => `t${m}` },
    });
    expect(result.groups[0]?.entries[0]?.timeLabel).toBe("t540–t600");
  });

  it("parses times with a custom parseTime", () => {
    const parseTime = (input: TimeInput): number => {
      if (typeof input === "number") return input;
      if (typeof input !== "string") return 0;
      const [hour, minute] = input.split("h");
      return Number(hour) * 60 + Number(minute);
    };
    const result = computeAgenda([item("1", "a", "9h30", "10h15")], columns, {
      start: "9h00",
      end: "18h00",
      timeAdapter: { formatTime: (m) => String(m), parseTime },
    });
    expect(result.groups[0]?.entries[0]).toMatchObject({ start: 570, end: 615, timeLabel: "570–615" });
  });
});

describe("computeAgenda: skipped items", () => {
  it("reports unknown columns and out-of-range items", () => {
    const result = computeAgenda(
      [
        item("ok", "a", "10:00", "11:00"),
        item("ghost", "nope", "10:00", "11:00"),
        item("before", "a", "07:00", "08:00"),
        item("after", "a", "19:00", "20:00"),
      ],
      columns,
      axis,
    );
    expect(entryIds(result, "a")).toEqual(["ok"]);
    expect(result.skipped).toEqual([
      { itemId: "ghost", reason: "unknown-column" },
      { itemId: "before", reason: "out-of-range" },
      { itemId: "after", reason: "out-of-range" },
    ]);
  });

  it("clips nothing: items overlapping an axis edge are still listed with their full range", () => {
    const result = computeAgenda(
      [item("early", "a", "08:00", "09:30"), item("late", "a", "17:30", "19:00")],
      columns,
      axis,
    );
    expect(result.groups[0]?.entries.map((entry) => [entry.start, entry.end])).toEqual([
      [480, 570],
      [1050, 1140],
    ]);
    expect(result.skipped).toEqual([]);
  });
});

describe("computeAgenda: errors", () => {
  it("throws on duplicate item ids", () => {
    expect(() =>
      computeAgenda([item("1", "a", "10:00", "11:00"), item("1", "b", "12:00", "13:00")], columns, axis),
    ).toThrow('Duplicate item id: "1"');
  });

  it("throws a RangeError for a non-finite order, even for skipped items", () => {
    for (const order of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(() => computeAgenda([item("1", "a", "10:00", "11:00", { order })], columns, axis)).toThrow(RangeError);
    }
    expect(() => computeAgenda([item("1", "nope", "10:00", "11:00", { order: Number.NaN })], columns, axis)).toThrow(
      /order must be a finite number \(item "1"/,
    );
    expect(() => computeAgenda([item("1", "a", "10:00", "11:00", { order: 0 })], columns, axis)).not.toThrow();
  });

  it("throws a RangeError for non-finite or empty axes", () => {
    const parseTime = (input: TimeInput) => (input === "bad" ? Number.NaN : Number(input));
    const timeAdapter: TimeAdapter = { formatTime: String, parseTime };
    expect(() => computeAgenda([], columns, { start: "bad", end: 10, timeAdapter })).toThrow(
      "start and end must be finite",
    );
    expect(() => computeAgenda([], columns, { start: 0, end: "bad", timeAdapter })).toThrow(RangeError);
    expect(() => computeAgenda([], columns, { start: "09:00", end: "09:00" })).toThrow("end must be after start");
    expect(() => computeAgenda([], columns, { start: "10:00", end: 540 })).toThrow(RangeError);
    expect(() => computeAgenda([], columns, { start: "10:00", end: "09:00" })).not.toThrow();
  });
});

describe("computeAgenda: zero-length items and boundaries", () => {
  it("lists a zero-length item inside the axis", () => {
    const result = computeAgenda([item("z", "a", "10:00", "10:00")], columns, axis);
    expect(result.groups[0]?.entries[0]).toMatchObject({ start: 600, end: 600, timeLabel: "10:00–10:00" });
  });

  it("skips zero-length items on or past the axis edges", () => {
    const result = computeAgenda(
      [item("atStart", "a", "09:00", "09:00"), item("atEnd", "a", "18:00", "18:00")],
      columns,
      axis,
    );
    expect(result.groups).toEqual([]);
    expect(result.skipped).toEqual([
      { itemId: "atStart", reason: "out-of-range" },
      { itemId: "atEnd", reason: "out-of-range" },
    ]);
  });

  it("treats the axis as half-open", () => {
    const result = computeAgenda(
      [
        item("endsAtStart", "a", "08:00", "09:00"),
        item("startsAtEnd", "a", "18:00", "19:00"),
        item("firstMinute", "a", "09:00", "09:01"),
        item("lastMinute", "a", "17:59", "18:00"),
      ],
      columns,
      axis,
    );
    expect(entryIds(result, "a")).toEqual(["firstMinute", "lastMinute"]);
    expect(result.skipped.map((s) => s.itemId)).toEqual(["endsAtStart", "startsAtEnd"]);
  });
});
