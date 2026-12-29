import { describe, expect, it } from "vitest";
import { computeLayout } from "../layout.js";
import { parseTimetableYaml, resolveTimetableFromSpec, TimetableSpecError, validateTimetableSpec } from "./index.js";
import { parseYamlDocument } from "./yaml.js";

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

  it("accepts optional column and month fields and treats a column with empty children as a leaf", () => {
    const sharedMeta = { source: "manual" };
    const input = {
      view: "month",
      columns: [
        { id: "a", children: [], width: "12rem", minWidth: 0, pinned: "start", collapsible: false },
        { id: "b", pinned: "end" },
      ],
      items: [
        { id: "i1", columnId: "a", start: 0, end: 30, meta: { list: [sharedMeta, 1, null], shared: sharedMeta } },
      ],
      monthOptions: { year: 2026, month: 1, weekStartsOn: 0, today: "2026-01-01", maxVisibleItems: 0 },
    };
    expect(validateTimetableSpec(input)).toBe(input);
  });

  it.each([null, [], 42, new Date(0)])("rejects a non-record spec (%j)", (input) => {
    expect(issuesOf(input)).toMatchObject([{ path: "$", code: "invalid-type" }]);
  });

  it.each([
    {
      input: { version: 2, view: 1, locale: "" },
      expected: [
        { path: "$.version", code: "invalid-version" },
        { path: "$.view", code: "invalid-view" },
        { path: "$.locale", code: "invalid-type" },
        { path: "$.columns", code: "required" },
      ],
    },
    {
      input: { columns: null, items: {}, timeAxis: [], monthOptions: null },
      expected: [
        { path: "$.timeAxis", code: "invalid-type" },
        { path: "$.columns", code: "invalid-type" },
        { path: "$.items", code: "invalid-type" },
        { path: "$.monthOptions", code: "invalid-type" },
      ],
    },
  ])("reports every root issue in $input", ({ input, expected }) => {
    expect(issuesOf(input)).toMatchObject(expected);
  });

  it("reports invalid column entries and field paths, including nested columns", () => {
    const columns = [
      null,
      { id: "", label: false, width: -1, minWidth: null, pinned: "left", collapsible: "yes", children: {} },
      { id: "group", children: [{ id: 2, width: Number.POSITIVE_INFINITY, extra: true }, { children: [] }] },
    ];
    expect(issuesOf({ columns })).toMatchObject([
      { path: "$.columns[0]", code: "invalid-type" },
      { path: "$.columns[1].id", code: "invalid-id" },
      { path: "$.columns[1].label", code: "invalid-type" },
      { path: "$.columns[1].width", code: "invalid-number" },
      { path: "$.columns[1].minWidth", code: "invalid-type" },
      { path: "$.columns[1].pinned", code: "invalid-value" },
      { path: "$.columns[1].collapsible", code: "invalid-type" },
      { path: "$.columns[1].children", code: "invalid-type" },
      { path: "$.columns[2].children[0].extra", code: "unknown-key" },
      { path: "$.columns[2].children[0].id", code: "invalid-id" },
      { path: "$.columns[2].children[0].width", code: "invalid-number" },
      { path: "$.columns[2].children[1].id", code: "invalid-id" },
    ]);
  });

  it("reports invalid item entries, missing times, and malformed fields", () => {
    const items = [
      [],
      { title: false, groupId: 1, meta: [] },
      { id: "", columnId: "", start: "not a time", end: null },
      { id: 1, columnId: 1, start: 0, end: 30 },
    ];
    expect(issuesOf({ columns: [], items })).toMatchObject([
      { path: "$.items[0]", code: "invalid-type" },
      { path: "$.items[1].id", code: "invalid-id" },
      { path: "$.items[1].columnId", code: "invalid-type" },
      { path: "$.items[1].start", code: "required" },
      { path: "$.items[1].end", code: "required" },
      { path: "$.items[1].title", code: "invalid-type" },
      { path: "$.items[1].groupId", code: "invalid-type" },
      { path: "$.items[1].meta", code: "invalid-type" },
      { path: "$.items[2].id", code: "invalid-id" },
      { path: "$.items[2].columnId", code: "invalid-type" },
      { path: "$.items[2].start", code: "invalid-time" },
      { path: "$.items[2].end", code: "invalid-type" },
      { path: "$.items[3].id", code: "invalid-id" },
      { path: "$.items[3].columnId", code: "invalid-type" },
    ]);
  });

  it("reports circular references, non-finite numbers, and non-plain objects inside metadata", () => {
    const list: unknown[] = [Number.NEGATIVE_INFINITY, new Date(0)];
    const meta = { list };
    list.push(meta);
    const items = [{ id: "i1", columnId: "a", start: 0, end: 30, meta }];
    expect(issuesOf({ columns: [{ id: "a" }], items })).toMatchObject([
      { path: "$.items[0].meta.list[0]", code: "non-finite-number" },
      { path: "$.items[0].meta.list[1]", code: "invalid-type" },
      { path: "$.items[0].meta.list[2]", code: "invalid-value" },
    ]);
  });

  it("reports missing time axis bounds and step", () => {
    expect(issuesOf({ columns: [], timeAxis: {} })).toMatchObject([
      { path: "$.timeAxis.start", code: "required" },
      { path: "$.timeAxis.end", code: "required" },
      { path: "$.timeAxis.stepMinutes", code: "invalid-type" },
    ]);
  });

  it("reports invalid month option types and ranges", () => {
    const monthOptions = {
      year: Number.NaN,
      month: 13,
      weekStartsOn: 2,
      today: new Date(0),
      maxVisibleItems: -1,
      weekdayLabels: ["Mon", 1],
    };
    expect(issuesOf({ columns: [], monthOptions })).toMatchObject([
      { path: "$.monthOptions.year", code: "invalid-number" },
      { path: "$.monthOptions.month", code: "invalid-value" },
      { path: "$.monthOptions.weekStartsOn", code: "invalid-value" },
      { path: "$.monthOptions.today", code: "invalid-type" },
      { path: "$.monthOptions.maxVisibleItems", code: "invalid-number" },
      { path: "$.monthOptions.weekdayLabels", code: "invalid-type" },
    ]);
  });

  it.each([
    ["year", "2026", "invalid-number"],
    ["month", "12", "invalid-value"],
    ["month", 1.5, "invalid-value"],
    ["month", 0, "invalid-value"],
    ["maxVisibleItems", "3", "invalid-number"],
    ["maxVisibleItems", Number.POSITIVE_INFINITY, "invalid-number"],
    ["weekdayLabels", "Mon", "invalid-type"],
  ])("rejects monthOptions.%s with value %s", (key, value, code) => {
    expect(issuesOf({ columns: [], monthOptions: { [key]: value } })).toMatchObject([
      { path: `$.monthOptions.${key}`, code },
    ]);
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

describe("parseYamlDocument", () => {
  it("parses plain scalars, nested flow collections, and quoted mapping keys", () => {
    const yaml = [
      "---",
      "'it''s:key': [FALSE, ~, Null, +.5, -2.5e+1, 1e999, token#part] # trailing comment",
      'flow: {"key:with,delimiters": [{empty:}, {}, []]}',
      "...",
    ].join("\r\n");
    expect(parseYamlDocument(yaml)).toEqual({
      "it's:key": [false, null, null, 0.5, -25, "1e999", "token#part"],
      flow: { "key:with,delimiters": [{ empty: null }, {}, []] },
    });
  });

  it("decodes double-quoted escapes and skips escaped quotes while scanning flow entries", () => {
    const yaml = String.raw`{"key\"#:,": ["\n\r\t\b\f\0\"\\\/\u0041\q", 'it''s,#:quoted']} # comment`;
    expect(parseYamlDocument(yaml)).toEqual({
      'key"#:,': ['\n\r\t\b\f\0"\\/Aq', "it's,#:quoted"],
    });
  });

  it("parses an indented block sequence with empty and nested entries", () => {
    const yaml = [
      "  -",
      "    nested:",
      "      [1, 2]",
      "    empty:",
      "  -",
      "  - 'plain: text'",
      "  - 09:30",
      "  -",
    ].join("\n");
    expect(parseYamlDocument(yaml)).toEqual([{ nested: [1, 2], empty: null }, null, "plain: text", "09:30", null]);
  });

  it("parses a flow sequence as the whole document", () => {
    expect(parseYamlDocument("[a, {b: [c]}]")).toEqual(["a", { b: ["c"] }]);
  });

  it("rejects non-string input at runtime", () => {
    expect(() => parseYamlDocument(null as unknown as string)).toThrow(
      expect.objectContaining({ issues: [{ path: "$", code: "invalid_type", message: "Expected a YAML string" }] }),
    );
  });

  it.each([
    ["---\n# only comment\n...", "empty_document", "YAML document is empty"],
    ["---\n \tcolumn: a", "invalid_indentation", "Line 2: Tabs are not supported for indentation"],
    ["a: 1\n  b: 2", "invalid_indentation", "Line 2: Unexpected indentation"],
    ["- 1\n  - 2", "invalid_indentation", "Line 2: Unexpected indentation"],
    ["a: 1\n- 2", "invalid_syntax", "Line 2: Unexpected list item in mapping"],
    ["- 1\na: 2", "invalid_syntax", "Line 2: Unexpected content"],
    ["[1]\na: 2", "invalid_syntax", "Line 2: Unexpected content"],
    ["a:1", "invalid_syntax", 'Line 1: Expected "key: value"'],
    [": value", "invalid_syntax", "Line 1: Empty key"],
    ['"": value', "invalid_syntax", "Line 1: Empty key"],
    ["{a: 1, 'a': 2}", "duplicate_key", 'Line 1: Duplicate key "a"'],
    ["a: 1\n'a': 2", "duplicate_key", 'Line 2: Duplicate key "a"'],
    ["{'__proto__': {}}", "prototype_pollution", 'Line 1: Forbidden key "__proto__"'],
    ["a: {b: 1", "invalid_syntax", "Line 1: Unterminated inline object"],
    ["a: [1", "invalid_syntax", "Line 1: Unterminated inline array"],
    ["a: [1,]", "invalid_syntax", "Line 1: Empty inline array item"],
    ["a: {b: 1,}", "invalid_syntax", "Line 1: Empty inline object entry"],
    ["a: {b}", "invalid_syntax", 'Line 1: Expected "key: value" in inline object'],
    ["a: [1}]", "invalid_syntax", 'Line 1: Unexpected "}"'],
    ["a: [[1]", "invalid_syntax", "Line 1: Unterminated flow collection"],
    ['a: ["unfinished]', "invalid_syntax", "Line 1: Unterminated quoted string"],
    ["a: ]", "invalid_syntax", 'Line 1: Unexpected "]"'],
    ["a: 'text' extra", "invalid_scalar", "Line 1: Unexpected characters after quoted string"],
    ['a: "text" extra', "invalid_scalar", "Line 1: Unexpected characters after quoted string"],
    ["a: 'unfinished", "invalid_scalar", "Line 1: Unterminated single-quoted string"],
    ['a: "unfinished', "invalid_scalar", "Line 1: Unterminated double-quoted string"],
    ['a: "ends in a backslash\\', "invalid_scalar", "Line 1: Unterminated escape sequence"],
    [String.raw`a: "\u12xz"`, "invalid_scalar", "Line 1: Invalid unicode escape sequence"],
  ])("rejects %j with %s", (yaml, code, message) => {
    expect(() => parseYamlDocument(yaml)).toThrow(expect.objectContaining({ issues: [{ path: "$", code, message }] }));
  });
});

const validYaml = `
# yaml-language-server comment
version: 1
view: agenda
locale: ko-KR
timeAxis:
  start: "09:00"
  end: "18:00"
  stepMinutes: 30
columns:
  - id: mon
    label: Monday
    children:
      - id: mon-a
        label: "Room A"
      - { id: mon-b, label: 'Room ''B''', width: 160 }
items:
  - id: i1
    columnId: mon-a
    start: "09:00"
    end: "09:30"
    title: "Fitting #1"
    meta: { source: yaml, tags: [vip, first], active: true, note: null }
monthOptions:
  year: 2026
  month: 12
  weekStartsOn: 1
  weekdayLabels: ["Sun", "Mon"]
`;

describe("parseTimetableYaml", () => {
  it("parses valid YAML including nested columns, comments, flow collections, and quotes", () => {
    const parsed = parseTimetableYaml(validYaml);
    expect(parsed.version).toBe(1);
    expect(parsed.view).toBe("agenda");
    expect(parsed.locale).toBe("ko-KR");
    expect(parsed.timeAxis).toEqual({ start: "09:00", end: "18:00", stepMinutes: 30 });
    expect(parsed.columns).toHaveLength(1);
    expect(parsed.columns[0]?.children?.[1]).toEqual({ id: "mon-b", label: "Room 'B'", width: 160 });
    expect(parsed.items?.[0]).toEqual({
      id: "i1",
      columnId: "mon-a",
      start: "09:00",
      end: "09:30",
      title: "Fitting #1",
      meta: { source: "yaml", tags: ["vip", "first"], active: true, note: null },
    });
  });

  it("supports raw YAML strings directly in validateTimetableSpec and resolveTimetableFromSpec", () => {
    const validated = validateTimetableSpec(validYaml);
    expect(validated.view).toBe("agenda");

    const resolved = resolveTimetableFromSpec(validYaml);
    expect(resolved.view).toBe("agenda");
    expect(resolved.timeAxis).toEqual({ start: "09:00", end: "18:00", step: 30 });
    expect(resolved.items[0]).toMatchObject({ id: "i1", column: "mon-a", title: "Fitting #1" });

    const layout = computeLayout(resolved.items, resolved.columns, resolved.timeAxis);
    expect(layout.skipped).toEqual([]);
  });

  it("rejects prototype pollution keys in YAML mappings and inline objects", () => {
    const protoRoot = "__proto__:\n  polluted: true\ncolumns: []\n";
    expect(() => parseTimetableYaml(protoRoot)).toThrow(TimetableSpecError);
    try {
      parseTimetableYaml(protoRoot);
    } catch (error) {
      expect((error as TimetableSpecError).issues[0]?.code).toBe("prototype_pollution");
    }

    const ctorInline =
      "columns: [{ id: a }]\nitems: [{ id: i1, columnId: a, start: '09:00', end: '10:00', meta: { constructor: {} } }]\n";
    expect(() => parseTimetableYaml(ctorInline)).toThrow(TimetableSpecError);
    expect(() => parseTimetableYaml("columns: []\nprototype:\n  x: 1\n")).toThrow(TimetableSpecError);
  });

  it("rejects empty documents, tabs, duplicate keys, and malformed syntax with TimetableSpecError", () => {
    const badInputs = [
      "",
      "   # only comment\n",
      "columns:\n\t- id: a\n",
      "columns: []\ncolumns: []\n",
      "columns: [unterminated\n",
      'columns:\n  - id: "unterminated\n',
      "just-a-scalar\n",
    ];
    for (const input of badInputs) {
      expect(() => parseTimetableYaml(input)).toThrow(TimetableSpecError);
    }
  });
});
