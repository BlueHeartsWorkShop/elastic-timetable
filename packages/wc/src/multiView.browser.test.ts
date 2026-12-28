import { type ColumnDef, koMessages, type TimetableItem } from "@blueheartsworkshop/elastic-timetable";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { defineElasticTimetableElement, type ElasticTimetableElement } from "./index.js";

defineElasticTimetableElement();

const columns: ColumnDef[] = [
  { id: "mon", label: "Mon" },
  { id: "tue", label: "Tue" },
];

const items: (TimetableItem & { title: string })[] = [
  { id: "1", column: "mon", start: "09:00", end: "10:00", title: "Standup", groupId: "grp-1" },
  { id: "2", column: "mon", start: "22:00", end: "01:00", title: "Night Shift", groupId: "grp-1" },
];

const mounted: HTMLElement[] = [];

function mount(props: Partial<ElasticTimetableElement>) {
  const el = document.createElement("elastic-timetable") as ElasticTimetableElement;
  Object.assign(el, { start: "00:00", end: "24:00", step: 60, columns, items }, props);
  document.body.append(el);
  mounted.push(el);
  return el;
}

afterEach(() => {
  while (mounted.length > 0) mounted.pop()?.remove();
});

describe("Web Component multi-view (agenda, board, month)", () => {
  it("renders agenda, board, and switches back to timetable cleanly", async () => {
    const onItemClick = vi.fn();
    const onItemDoubleClick = vi.fn();
    const el = mount({
      view: "agenda",
      nextDayColumn: (id) => (id === "mon" ? "tue" : undefined),
      selectedIds: ["1"],
      itemClassName: (it) => (it.id === "1" ? "custom-cls" : undefined),
      onItemClick,
      onItemDoubleClick,
    });

    await expect.poll(() => el.querySelector('[data-view="agenda"]')).not.toBeNull();
    expect(el.querySelector(".et-agenda-badge")?.textContent).toBe("Continued");
    const first = el.querySelector<HTMLElement>('[data-item-id="1"]')!;
    expect(first.classList.contains("et-card--selected")).toBe(true);

    await userEvent.hover(first);
    await expect.poll(() => el.querySelectorAll(".et-card--group-linked").length).toBeGreaterThanOrEqual(2);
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

    const results = await axe.run(el);
    expect(results.violations).toEqual([]);

    el.view = "board";
    await expect.poll(() => el.querySelector('[data-view="board"]')).not.toBeNull();
    expect(el.querySelectorAll(".et-board-column")).toHaveLength(2);

    el.view = "timetable";
    await expect.poll(() => el.querySelector('[data-view="board"]')).toBeNull();
    expect(el.querySelector(".et:not([hidden])")).not.toBeNull();
  });

  it("renders month view with +N more expansion, custom event, and empty state", async () => {
    const emptyEl = mount({ view: "agenda", items: [], messages: koMessages });
    await expect.poll(() => emptyEl.querySelector(".et-agenda-empty")?.textContent).toBe(koMessages.emptyState);

    const monthItems = [
      { id: "m1", column: "2026-12-10", start: "09:00", end: "10:00", title: "One" },
      { id: "m2", column: "2026-12-10", start: "10:00", end: "11:00", title: "Two" },
      { id: "m3", column: "2026-12-10", start: "11:00", end: "12:00", title: "Three" },
    ];
    const onMonthDayClick = vi.fn();
    const dayEventListener = vi.fn();
    const el = mount({
      view: "month",
      items: monthItems,
      columns: [],
      monthOptions: { year: 2026, month: 12, today: "2026-12-10", maxVisibleItems: 2 },
      onMonthDayClick,
    });
    el.addEventListener("et-month-day-click", dayEventListener);

    await expect.poll(() => el.querySelector('[data-date="2026-12-10"]')).not.toBeNull();
    const dec10 = el.querySelector<HTMLElement>('[data-date="2026-12-10"]')!;
    expect(dec10.querySelectorAll(".et-month-item")).toHaveLength(2);

    await userEvent.click(dec10.querySelector<HTMLButtonElement>(".et-month-more")!);
    await expect.poll(() => el.querySelectorAll('[data-date="2026-12-10"] .et-month-item').length).toBe(3);

    await userEvent.click(el.querySelector<HTMLButtonElement>('[data-date="2026-12-10"] .et-month-day-num')!);
    expect(onMonthDayClick).toHaveBeenCalledTimes(1);
    expect(dayEventListener).toHaveBeenCalledTimes(1);

    const results = await axe.run(el);
    expect(results.violations).toEqual([]);
  });

  it("re-attaches virtualization when switching from agenda back to timetable", async () => {
    const manyColumns = Array.from({ length: 30 }, (_, i) => ({
      id: `room-${i}`,
      label: `Room ${i}`,
      width: 150,
    }));
    const scroller = document.createElement("div");
    scroller.style.cssText = "width: 480px; height: 320px; overflow: auto;";
    const el = document.createElement("elastic-timetable") as ElasticTimetableElement;
    Object.assign(el, {
      view: "timetable",
      start: 0,
      end: 1440,
      step: 10,
      columns: manyColumns,
      items: [{ id: "late", column: "room-20", start: 1380, end: 1420, title: "Late" }],
      virtualize: true,
    });
    scroller.append(el);
    document.body.append(scroller);
    mounted.push(scroller);

    await expect.poll(() => el.querySelector(".et--virtual")).not.toBeNull();
    expect(el.querySelector('.et-card[data-item="late"]')).toBeNull();
    el.view = "agenda";
    await expect.poll(() => el.querySelector('[data-view="agenda"]')).not.toBeNull();
    el.view = "timetable";
    await expect.poll(() => el.querySelector(".et--virtual:not([hidden])")).not.toBeNull();
    expect(el.querySelector('.et-card[data-item="late"]')).toBeNull();

    // After switching back, scrolling must re-render the virtual window around the scrolled row.
    expect(el.scrollToColumn("room-20")).toBe(true);
    scroller.scrollTop = scroller.scrollHeight;
    scroller.dispatchEvent(new Event("scroll"));
    await expect.poll(() => el.querySelector('.et-card[data-item="late"]')).not.toBeNull();
  });
});
