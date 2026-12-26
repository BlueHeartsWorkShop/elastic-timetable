import { afterEach, describe, expect, it, vi } from "vitest";
import { itemSpan } from "./edit.js";
import { computeLayout } from "./layout.js";
import { buildBatchMove, findOverlappingItems } from "./selection.js";
import { toMinutes } from "./time.js";
import {
  createIntlTimeAdapter,
  createTemporalTimeAdapter,
  defaultTimeAdapter,
  type IntlTimeAdapterOptions,
  resolveTimeAdapter,
  type TimeAdapter,
  temporalToMinutes,
} from "./timeAdapter.js";
import type { CardPlacement, ColumnDef, TimeInput, TimetableItem } from "./types.js";

const spaces = (text: string) => text.replace(/\s/g, " ");
const intl = (locale?: string | readonly string[], options?: IntlTimeAdapterOptions) =>
  resolveTimeAdapter(createIntlTimeAdapter(locale, options));
const utc = (hour: number, minute: number) => new Date(Date.UTC(2000, 0, 1, hour, minute));
const nativeFormat = (locale: string, options: Intl.DateTimeFormatOptions = {}) =>
  new Intl.DateTimeFormat(locale, { timeZone: "UTC", hour: "2-digit", minute: "2-digit", ...options });

describe("defaultTimeAdapter and resolveTimeAdapter", () => {
  it("formats and parses like the built-in helpers", () => {
    expect(defaultTimeAdapter.formatTime(570)).toBe("09:30");
    expect(defaultTimeAdapter.formatTimeRange(1380, 1500)).toBe("23:00–01:00");
    expect(defaultTimeAdapter.parseTime("09:30")).toBe(570);
    expect(resolveTimeAdapter()).toBe(defaultTimeAdapter);
    expect(resolveTimeAdapter(undefined)).toBe(defaultTimeAdapter);
  });

  it("fills missing methods from formatTime and toMinutes", () => {
    const resolved = resolveTimeAdapter({ formatTime: (m) => `t${m}` });
    expect(resolved.formatTime(5)).toBe("t5");
    expect(resolved.formatTimeRange(5, 9)).toBe("t5–t9");
    expect(resolved.parseTime("01:00")).toBe(60);
  });

  it("uses every provided method and keeps `this`", () => {
    class Adapter implements TimeAdapter {
      private readonly tag = "x";
      formatTime(minutes: number) {
        return `${this.tag}${minutes}`;
      }
      formatTimeRange(start: number, end: number) {
        return `${this.tag}${start}..${end}`;
      }
      parseTime(input: TimeInput) {
        return this.tag.length + toMinutes(input);
      }
    }
    const resolved = resolveTimeAdapter(new Adapter());
    expect(resolved.formatTime(1)).toBe("x1");
    expect(resolved.formatTimeRange(1, 2)).toBe("x1..2");
    expect(resolved.parseTime(10)).toBe(11);
  });
});

describe("createIntlTimeAdapter", () => {
  it("formats en-US 12-hour time without depending on the host time zone", () => {
    const adapter = intl("en-US");
    expect(spaces(adapter.formatTime(540))).toBe("09:00 AM");
    expect(spaces(adapter.formatTime(1470))).toBe("12:30 AM");
    expect(adapter.formatTimeRange(540, 630)).toBe(nativeFormat("en-US").formatRange(utc(9, 0), utc(10, 30)));
  });

  it("does not provide parseTime", () => {
    expect(createIntlTimeAdapter().parseTime).toBeUndefined();
  });

  it("applies hour, minute, hour12 and hourCycle options", () => {
    expect(spaces(intl("en-US", { hour: "numeric" }).formatTime(540))).toBe("9:00 AM");
    expect(intl("en-US", { minute: "numeric", hour12: false }).formatTime(545)).toBe(
      nativeFormat("en-US", { minute: "numeric", hour12: false }).format(utc(9, 5)),
    );
    expect(intl("en-US", { hour12: false }).formatTime(780)).toBe("13:00");
    expect(intl("en-US", { hourCycle: "h23" }).formatTime(0)).toBe("00:00");
    expect(intl("en-US", { hourCycle: "h24" }).formatTime(0)).toBe("24:00");
  });

  it("formats ko-KR and ar-SA with Arabic digits", () => {
    expect(intl("ko-KR").formatTime(810)).toContain("오후");
    const arabic = intl("ar-SA", { numberingSystem: "arab" });
    expect(arabic.formatTime(570)).toContain("٠٩:٣٠");
    expect(arabic.formatTimeRange(540, 600)).toMatch(/[٠-٩]/);
    expect(intl("ar-SA", { numberingSystem: "latn" }).formatTime(570)).toContain("09:30");
  });

  it("accepts a locale list", () => {
    expect(intl(["ko-KR", "en-US"] as const).formatTime(810)).toContain("오후");
  });

  it("joins ranges with rangeSeparator, even an empty one", () => {
    expect(intl("en-GB", { rangeSeparator: " to " }).formatTimeRange(540, 600)).toBe("09:00 to 10:00");
    expect(intl("en-GB", { rangeSeparator: "" }).formatTimeRange(540, 600)).toBe("09:0010:00");
  });

  it.each([
    ["overnight", 1320, 60, "22:00–01:00"],
    ["overnight on the axis", 1320, 1500, "22:00–01:00"],
    ["ending at 24:00", 1380, 1440, "23:00–00:00"],
    ["empty", 540, 540, "09:00–09:00"],
    ["longer than a day", 540, 2040, "09:00–10:00"],
  ])("joins %s ranges by hand", (_name, start, end, expected) => {
    expect(intl("en-US", { hourCycle: "h23" }).formatTimeRange(start, end)).toBe(expected);
  });

  it("uses the locale range format after midnight on the same day", () => {
    const options = { hourCycle: "h23" } as const;
    expect(intl("en-US", options).formatTimeRange(1470, 1500)).toBe(
      nativeFormat("en-US", options).formatRange(utc(0, 30), utc(1, 0)),
    );
  });

  it("falls back when formatRange is unavailable", () => {
    const proto = Intl.DateTimeFormat.prototype;
    const descriptor = Object.getOwnPropertyDescriptor(proto, "formatRange") as PropertyDescriptor;
    Object.defineProperty(proto, "formatRange", { configurable: true, value: undefined });
    try {
      expect(intl("en-US", { hourCycle: "h23" }).formatTimeRange(540, 600)).toBe("09:00–10:00");
    } finally {
      Object.defineProperty(proto, "formatRange", descriptor);
    }
  });
});

describe("custom parseTime in core helpers", () => {
  // Stands in for a dayjs or Luxon based parser: "9h30" plus the plain numbers that events report.
  const parseTime = (input: TimeInput): number => {
    if (typeof input !== "string") return toMinutes(input);
    const [hour, minute] = input.split("h");
    return Number(hour) * 60 + Number(minute);
  };
  const columns: ColumnDef[] = [{ id: "a" }, { id: "b" }];
  const items: TimetableItem[] = [{ id: "1", column: "a", start: "9h00", end: "9h30" }];
  const layout = computeLayout(items, columns, { start: "9h00", end: "11h00", step: 30, parseTime });
  const item = items[0] as TimetableItem;

  it("reads axis and item times", () => {
    expect(layout.rows).toHaveLength(4);
    expect(layout.rows[0]?.start).toBe(540);
    expect(itemSpan(layout, item, parseTime)).toEqual({ column: "a", start: 540, end: 570 });
  });

  it("detects overlaps with and without an axis", () => {
    const candidate = { column: "a", start: "9h15", end: "9h45" };
    expect(findOverlappingItems(items, candidate, { parseTime })).toEqual(items);
    expect(findOverlappingItems(items, candidate, { parseTime, axisStart: "9h00", axisEnd: "11h00" })).toEqual(items);
  });

  it("builds batch moves", () => {
    const placement = layout.placements.find((p): p is CardPlacement => p.kind === "card") as CardPlacement;
    const member = { item, placement };
    const built = buildBatchMove(layout, member, [member], { row: 1, column: 1 }, "keyboard", parseTime);
    expect(built?.event.primary).toMatchObject({ column: "b", start: 570, end: 600 });
  });
});

describe("temporalToMinutes", () => {
  it("converts a PlainTime-like value to minutes since 00:00", () => {
    expect(temporalToMinutes({ hour: 0, minute: 0 })).toBe(0);
    expect(temporalToMinutes({ hour: 9, minute: 30 })).toBe(570);
    expect(temporalToMinutes({ hour: 23, minute: 59 })).toBe(1439);
  });

  it("turns seconds into a fraction of a minute and ignores milliseconds", () => {
    expect(temporalToMinutes({ hour: 9, minute: 30, second: 30 })).toBe(570.5);
    expect(temporalToMinutes({ hour: 9, minute: 30, second: 0 })).toBe(570);
    expect(temporalToMinutes({ hour: 0, minute: 0, second: 15 })).toBe(0.25);
    expect(temporalToMinutes({ hour: 9, minute: 30, millisecond: 999 })).toBe(570);
  });

  it("throws a RangeError for non-finite fields", () => {
    expect(() => temporalToMinutes({ hour: Number.NaN, minute: 0 })).toThrow(RangeError);
    expect(() => temporalToMinutes({ hour: 9, minute: Number.POSITIVE_INFINITY })).toThrow(RangeError);
    expect(() => temporalToMinutes({ hour: 9, minute: 0, second: Number.NaN })).toThrow(RangeError);
    expect(() => temporalToMinutes({ hour: Number.NaN, minute: 0 })).toThrow(/Invalid time/);
    expect(() => temporalToMinutes({} as never)).toThrow(RangeError);
  });
});

describe("createTemporalTimeAdapter", () => {
  class FakePlainTime {
    constructor(
      readonly hour: number,
      readonly minute: number,
    ) {}
  }
  interface FakeFormatter {
    format(value: unknown): string;
    formatRange?(start: unknown, end: unknown): string;
  }
  const label = (value: unknown): string =>
    value instanceof FakePlainTime ? `${value.hour}h${value.minute}` : `D${(value as Date).getUTCHours()}`;
  const withRange: FakeFormatter = {
    format: label,
    formatRange: (start, end) => `R[${label(start)}|${label(end)}]`,
  };

  /** Runs `run` with a fake `Temporal.PlainTime` and an `Intl.DateTimeFormat` that returns `formatter`. */
  const withFakeTemporal = (formatter: FakeFormatter, run: (constructorCalls: unknown[][]) => void) => {
    const calls: unknown[][] = [];
    const original = Object.getOwnPropertyDescriptor(Intl, "DateTimeFormat") as PropertyDescriptor;
    vi.stubGlobal("Temporal", { PlainTime: FakePlainTime });
    Object.defineProperty(Intl, "DateTimeFormat", {
      configurable: true,
      writable: true,
      value: function FakeDateTimeFormat(...args: unknown[]) {
        calls.push(args);
        return formatter;
      },
    });
    try {
      run(calls);
    } finally {
      Object.defineProperty(Intl, "DateTimeFormat", original);
    }
  };

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("without Temporal", () => {
    it("falls back to the Date based Intl adapter when globalThis.Temporal is undefined", () => {
      vi.stubGlobal("Temporal", undefined);
      const adapter = createTemporalTimeAdapter("en-US", { hourCycle: "h23" });
      const reference = createIntlTimeAdapter("en-US", { hourCycle: "h23" });
      expect(adapter.parseTime).toBeUndefined();
      expect(adapter.formatTime(570)).toBe(reference.formatTime(570));
      expect(adapter.formatTimeRange?.(540, 630)).toBe(reference.formatTimeRange?.(540, 630));
      expect(adapter.formatTimeRange?.(1380, 1500)).toBe("23:00–01:00");
    });

    it("falls back when Temporal has no PlainTime", () => {
      vi.stubGlobal("Temporal", {});
      const adapter = createTemporalTimeAdapter("en-US", { hourCycle: "h23" });
      expect(adapter.formatTime(570)).toBe("09:30");
    });

    it("honors rangeSeparator on the fallback", () => {
      vi.stubGlobal("Temporal", undefined);
      expect(createTemporalTimeAdapter("en-GB", { rangeSeparator: " to " }).formatTimeRange?.(540, 600)).toBe(
        "09:00 to 10:00",
      );
    });
  });

  describe("with Temporal", () => {
    it("formats PlainTime values with the native formatter", () => {
      withFakeTemporal(withRange, (calls) => {
        const adapter = createTemporalTimeAdapter("en-US", { hourCycle: "h23" });
        expect(adapter.parseTime).toBeUndefined();
        expect(adapter.formatTime(570)).toBe("9h30");
        expect(adapter.formatTime(1500)).toBe("1h0");
        expect(adapter.formatTime(-60)).toBe("23h0");
        expect(calls[0]).toEqual(["en-US", { timeZone: "UTC", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }]);
      });
    });

    it("uses formatRange for same-day ranges", () => {
      withFakeTemporal(withRange, () => {
        const adapter = createTemporalTimeAdapter("en-US");
        expect(adapter.formatTimeRange?.(540, 630)).toBe("R[9h0|10h30]");
        expect(adapter.formatTimeRange?.(1470, 1500)).toBe("R[0h30|1h0]");
      });
    });

    it.each([
      ["overnight", 1380, 1500, "23h0–1h0"],
      ["backwards", 600, 540, "10h0–9h0"],
      ["empty", 540, 540, "9h0–9h0"],
      ["a full day", 540, 1980, "9h0–9h0"],
      ["ending at 24:00", 1380, 1440, "23h0–0h0"],
    ])("joins %s ranges by hand", (_name, start, end, expected) => {
      withFakeTemporal(withRange, () => {
        expect(createTemporalTimeAdapter().formatTimeRange?.(start, end)).toBe(expected);
      });
    });

    it("joins ranges by hand when the formatter has no formatRange", () => {
      withFakeTemporal({ format: label }, () => {
        expect(createTemporalTimeAdapter().formatTimeRange?.(540, 630)).toBe("9h0–10h30");
      });
    });

    it("joins ranges with rangeSeparator, even an empty one, instead of formatRange", () => {
      withFakeTemporal(withRange, () => {
        expect(createTemporalTimeAdapter("en-US", { rangeSeparator: " to " }).formatTimeRange?.(540, 630)).toBe(
          "9h0 to 10h30",
        );
        expect(createTemporalTimeAdapter("en-US", { rangeSeparator: "" }).formatTimeRange?.(540, 630)).toBe("9h010h30");
        expect(createTemporalTimeAdapter("en-US", { rangeSeparator: "→" }).formatTimeRange?.(1380, 1500)).toBe(
          "23h0→1h0",
        );
      });
    });

    it("falls back to the Date adapter when the formatter rejects PlainTime (polyfill)", () => {
      const rejecting: FakeFormatter = {
        format: (value) => {
          if (value instanceof FakePlainTime) throw new TypeError("not a Date");
          return label(value);
        },
      };
      withFakeTemporal(rejecting, () => {
        const adapter = createTemporalTimeAdapter("en-US");
        expect(adapter.formatTime(570)).toBe("D9");
        expect(adapter.formatTimeRange?.(540, 630)).toBe("D9–D10");
      });
    });
  });
});
