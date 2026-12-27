import { type ColumnDef, koMessages, type TimetableItem } from "@blueheartsworkshop/elastic-timetable";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-vue";
import { ElasticTimetable } from "./index.js";

interface Booking extends TimetableItem {
  readonly title: string;
}

const columns: ColumnDef[] = [
  { id: "mon", label: "Mon" },
  { id: "tue", label: "Tue" },
];

const items: Booking[] = [
  { id: "1", column: "mon", start: "09:00", end: "10:00", title: "Standup", groupId: "grp-1" },
  { id: "2", column: "mon", start: "22:00", end: "01:00", title: "Night Shift", groupId: "grp-1" },
];

afterEach(async () => {
  await cleanup();
});

describe("Vue multi-view (agenda, board, month)", () => {
  it("renders agenda view with interactions, carry-over badge, selection, and group hover", async () => {
    const onItemClick = vi.fn();
    const onItemDoubleClick = vi.fn();
    const { container } = await render(ElasticTimetable, {
      props: {
        view: "agenda",
        items,
        columns,
        start: "00:00",
        end: "24:00",
        step: 60,
        nextDayColumn: (id: string) => (id === "mon" ? "tue" : undefined),
        selectedIds: ["1"],
        itemClassName: (it: TimetableItem) => (it.id === "1" ? "custom-cls" : undefined),
        onItemClick,
        onItemDoubleClick,
      },
    });

    expect(container.querySelector('[data-view="agenda"]')).not.toBeNull();
    expect(container.querySelector(".et-agenda-badge")?.textContent).toBe("Continued");
    const first = container.querySelector<HTMLElement>('[data-item-id="1"]')!;
    expect(first.classList.contains("et-card--selected")).toBe(true);
    expect(first.classList.contains("custom-cls")).toBe(true);

    await userEvent.hover(first);
    await expect.poll(() => container.querySelectorAll(".et-card--group-linked").length).toBeGreaterThanOrEqual(2);
    await userEvent.unhover(first);

    await userEvent.click(first);
    expect(onItemClick).toHaveBeenCalledTimes(1);
    await userEvent.dblClick(first);
    expect(onItemDoubleClick).toHaveBeenCalledTimes(1);

    first.focus();
    await userEvent.keyboard("{Enter}");
    expect(onItemClick).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: "1" }),
      expect.objectContaining({ itemId: "1" }),
      expect.objectContaining({ via: "keyboard" }),
    );

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it("renders board view and empty agenda state", async () => {
    const empty = await render(ElasticTimetable, {
      props: { view: "agenda", items: [], columns, start: "09:00", end: "17:00", step: 60, messages: koMessages },
    });
    expect(empty.container.querySelector(".et-agenda-empty")?.textContent).toBe(koMessages.emptyState);
    await cleanup();

    const onItemClick = vi.fn();
    const { container } = await render(ElasticTimetable, {
      props: { view: "board", items: [items[0]!], columns, start: "09:00", end: "17:00", step: 60, onItemClick },
    });
    expect(container.querySelectorAll(".et-board-column")).toHaveLength(2);
    expect(container.querySelectorAll(".et-board-empty")).toHaveLength(1);
    await userEvent.click(container.querySelector<HTMLElement>(".et-board-card")!);
    expect(onItemClick).toHaveBeenCalledTimes(1);
  });

  it("renders month view with +N more expansion and day click", async () => {
    const monthItems: Booking[] = [
      { id: "m1", column: "2026-12-10", start: "09:00", end: "10:00", title: "One" },
      { id: "m2", column: "2026-12-10", start: "10:00", end: "11:00", title: "Two" },
      { id: "m3", column: "2026-12-10", start: "11:00", end: "12:00", title: "Three" },
    ];
    const onMonthDayClick = vi.fn();
    const onItemClick = vi.fn();

    const { container } = await render(ElasticTimetable, {
      props: {
        view: "month",
        items: monthItems,
        columns: [],
        start: "00:00",
        end: "24:00",
        step: 60,
        monthOptions: { year: 2026, month: 12, today: "2026-12-10", maxVisibleItems: 2 },
        onMonthDayClick,
        onItemClick,
      },
    });

    const dec10 = container.querySelector<HTMLElement>('[data-date="2026-12-10"]')!;
    expect(dec10.querySelectorAll(".et-month-item")).toHaveLength(2);
    await userEvent.click(dec10.querySelector<HTMLButtonElement>(".et-month-more")!);
    expect(dec10.querySelectorAll(".et-month-item")).toHaveLength(3);

    await userEvent.click(dec10.querySelector<HTMLButtonElement>(".et-month-day-num")!);
    expect(onMonthDayClick).toHaveBeenCalledTimes(1);

    await userEvent.click(dec10.querySelector<HTMLElement>('[data-item-id="m1"]')!);
    expect(onItemClick).toHaveBeenCalledTimes(1);

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
