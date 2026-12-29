import { describe, expect, it } from "vitest";
import { computeLayout } from "../layout.js";
import { resolveTimetableFromSpec, TimetableSpecError, validateTimetableSpec } from "./index.js";

const validSpec = {
  version: 1,
  view: "agenda",
  locale: "ko-KR",
  timeAxis: { start: "09:00", end: "18:00", stepMinutes: 10 },
  columns: [
    {
      id: "mon",
      label: "Monday",
      children: [
        { id: "mon-a", label: "Room A" },
        { id: "mon-b", label: "Room B", width: 160 },
      ],
    },
    { id: "tue", label: "Tuesday", children: [{ id: "tue-a", label: "Room A" }] },
  ],
  items: [
    { id: "i1", columnId: "mon-a", start: "09:00", end: "09:30", title: "Fitting", groupId: "g1" },
    { id: "i2", columnId: "tue-a", start: 540, end: 570, meta: { source: "yaml", priority: 2 } },
  ],
  monthOptions: { year: 2026, month: 12, weekStartsOn: 1, weekdayLabels: ["Sun", "Mon"] },
} as const;

function issuesOf(input: unknown) {
  try {
    validateTimetableSpec(input);
  } catch (error) {
    expect(error).toBeInstanceOf(TimetableSpecError);
    if (error instanceof TimetableSpecError) return [...error.issues];
  }
  throw new Error("Expected TimetableSpecError");
}

describe("validateTimetableSpec", () => {
  it("accepts valid nested columns and items", () => {
    expect(validateTimetableSpec(validSpec)).toBe(validSpec);
  });

  it("rejects duplicate column ids including nested group children", () => {
    const issues = issuesOf({
      columns: [{ id: "g", children: [{ id: "a" }, { id: "a" }] }, { id: "g" }],
    });
    expect(issues.some((issue) => issue.code === "duplicate-column-id")).toBe(true);
    expect(issues.filter((issue) => issue.code === "duplicate-column-id")).toHaveLength(2);
  });

  it("rejects an item referencing a missing or non-leaf column", () => {
    const missing = issuesOf({
      columns: [{ id: "g", children: [{ id: "a" }] }],
      items: [{ id: "i1", columnId: "missing", start: "09:00", end: "10:00" }],
    });
    expect(missing.some((issue) => issue.code === "unknown-column")).toBe(true);

    const group = issuesOf({
      columns: [{ id: "g", children: [{ id: "a" }] }],
      items: [{ id: "i1", columnId: "g", start: "09:00", end: "10:00" }],
    });
    expect(group.some((issue) => issue.code === "unknown-column")).toBe(true);
  });

  it("rejects duplicate item ids", () => {
    const issues = issuesOf({
      columns: [{ id: "a" }],
      items: [
        { id: "same", columnId: "a", start: "09:00", end: "10:00" },
        { id: "same", columnId: "a", start: "10:00", end: "11:00" },
      ],
    });
    expect(issues.some((issue) => issue.code === "duplicate-item-id")).toBe(true);
  });

  it("rejects invalid timeAxis ranges, steps, and non-finite numbers", () => {
    const range = issuesOf({
      timeAxis: { start: "18:00", end: "09:00", stepMinutes: 10 },
      columns: [],
    });
    expect(range.some((issue) => issue.code === "invalid-time-axis")).toBe(true);

    for (const stepMinutes of [0, -5, Number.NaN, Number.POSITIVE_INFINITY]) {
      const issues = issuesOf({
        timeAxis: { start: "09:00", end: "18:00", stepMinutes },
        columns: [],
      });
      expect(issues.some((issue) => issue.code === "invalid-step")).toBe(true);
    }

    const nonFinite = issuesOf({
      timeAxis: { start: Number.NaN, end: 600, stepMinutes: 10 },
      columns: [],
    });
    expect(nonFinite.some((issue) => issue.code === "non-finite-number")).toBe(true);
  });

  it("rejects invalid views and unknown keys", () => {
    const view = issuesOf({ view: "kanban", columns: [] });
    expect(view[0]).toMatchObject({ code: "invalid-view" });

    const unknown = issuesOf({ columns: [], extra: true });
    expect(unknown.some((issue) => issue.code === "unknown-key")).toBe(true);
  });

  it("rejects prototype pollution keys at any level", () => {
    const root = JSON.parse('{"columns":[],"__proto__":{"polluted":true}}');
    expect(issuesOf(root).some((issue) => issue.code === "prototype-pollution")).toBe(true);

    const nested = JSON.parse(
      '{"columns":[{"id":"a"}],"items":[{"id":"i1","columnId":"a","start":"09:00","end":"10:00","meta":{"constructor":{"prototype":{"x":1}}}}]}',
    );
    expect(issuesOf(nested).some((issue) => issue.code === "prototype-pollution")).toBe(true);
  });
});

describe("resolveTimetableFromSpec", () => {
  it("validates and normalizes columns, items, timeAxis, and defaults", () => {
    const resolved = resolveTimetableFromSpec(validSpec);
    expect(resolved.view).toBe("agenda");
    expect(resolved.locale).toBe("ko-KR");
    expect(resolved.timeAxis).toEqual({ start: "09:00", end: "18:00", step: 10 });
    expect(resolved.columns).toEqual(validSpec.columns);
    expect(resolved.items).toEqual([
      { id: "i1", column: "mon-a", start: "09:00", end: "09:30", title: "Fitting", groupId: "g1" },
      { id: "i2", column: "tue-a", start: 540, end: 570, meta: { source: "yaml", priority: 2 } },
    ]);
    expect(resolved.monthOptions).toEqual(validSpec.monthOptions);

    const minimal = resolveTimetableFromSpec({ columns: [] });
    expect(minimal).toMatchObject({
      view: "timetable",
      locale: "en",
      timeAxis: { start: "00:00", end: "24:00", step: 60 },
      columns: [],
      items: [],
      monthOptions: {},
    });
  });

  it("feeds core layout helpers with resolved items and timeAxis", () => {
    const resolved = resolveTimetableFromSpec(validSpec);
    const layout = computeLayout(resolved.items, resolved.columns, resolved.timeAxis);
    expect(layout.skipped).toEqual([]);
    expect(layout.placements.filter((placement) => placement.kind === "card").map((p) => p.itemId)).toEqual([
      "i1",
      "i2",
    ]);
  });

  it("throws TimetableSpecError from validation", () => {
    expect(() => resolveTimetableFromSpec({ columns: [], view: "nope" })).toThrow(TimetableSpecError);
  });
});
