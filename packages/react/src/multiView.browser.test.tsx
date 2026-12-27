import { type ColumnDef, koMessages, type TimetableItem } from "@blueheartsworkshop/elastic-timetable";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import { ElasticTimetable } from "./ElasticTimetable.js";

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

describe("React multi-view (agenda, board, month)", () => {
  it("renders agenda view with groups, carry-over badge, selection, group hover, and click/keyboard handlers", async () => {
    const onItemClick = vi.fn();
    const onItemDoubleClick = vi.fn();
    const { container } = await render(
      <ElasticTimetable
        view="agenda"
        items={items}
        columns={columns}
        start="00:00"
        end="24:00"
        step={60}
        nextDayColumn={(id) => (id === "mon" ? "tue" : undefined)}
        selectedIds={["1"]}
        itemClassName={(it) => (it.id === "1" ? "custom-cls" : undefined)}
        onItemClick={onItemClick}
        onItemDoubleClick={onItemDoubleClick}
      />,
    );

    const root = container.querySelector<HTMLElement>('[data-view="agenda"]');
    expect(root).not.toBeNull();
    expect(container.querySelectorAll(".et-agenda-group")).toHaveLength(2);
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
    expect(onItemClick).toHaveBeenCalledWith(
      expect.objectContaining({ id: "1" }),
      expect.objectContaining({ kind: "card", itemId: "1" }),
      expect.objectContaining({ via: "keyboard" }),
    );

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it("renders agenda empty state and board view including empty columns", async () => {
    const emptyRender = await render(
      <ElasticTimetable
        view="agenda"
        items={[]}
        columns={columns}
        start="09:00"
        end="17:00"
        step={60}
        messages={koMessages}
      />,
    );
    expect(emptyRender.container.querySelector(".et-agenda-empty")?.textContent).toBe(koMessages.emptyState);
    await cleanup();

    const onItemClick = vi.fn();
    const { container } = await render(
      <ElasticTimetable
        view="board"
        items={[items[0]!]}
        columns={columns}
        start="09:00"
        end="17:00"
        step={60}
        onItemClick={onItemClick}
      />,
    );

    expect(container.querySelector('[data-view="board"]')).not.toBeNull();
    expect(container.querySelectorAll(".et-board-column")).toHaveLength(2);
    expect(container.querySelectorAll(".et-board-empty")).toHaveLength(1);
    const card = container.querySelector<HTMLElement>(".et-board-card")!;
    await userEvent.click(card);
    expect(onItemClick).toHaveBeenCalledTimes(1);

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it("renders month view with overflow +N more toggle, day click, and passes axe", async () => {
    const monthItems: Booking[] = [
      { id: "m1", column: "2026-12-10", start: "09:00", end: "10:00", title: "One" },
      { id: "m2", column: "2026-12-10", start: "10:00", end: "11:00", title: "Two" },
      { id: "m3", column: "2026-12-10", start: "11:00", end: "12:00", title: "Three" },
      { id: "m4", column: "2026-12-10", start: "12:00", end: "13:00", title: "Four" },
    ];
    const onMonthDayClick = vi.fn();
    const onItemClick = vi.fn();

    const { container } = await render(
      <ElasticTimetable
        view="month"
        items={monthItems}
        columns={[]}
        start="00:00"
        end="24:00"
        step={60}
        monthOptions={{ year: 2026, month: 12, today: "2026-12-10", maxVisibleItems: 2 }}
        onMonthDayClick={onMonthDayClick}
        onItemClick={onItemClick}
        messages={koMessages}
      />,
    );

    const dec10 = container.querySelector<HTMLElement>('[data-date="2026-12-10"]')!;
    expect(dec10.classList.contains("et-month-day--today")).toBe(true);
    expect(dec10.querySelectorAll(".et-month-item")).toHaveLength(2);

    const moreBtn = dec10.querySelector<HTMLButtonElement>(".et-month-more")!;
    expect(moreBtn.textContent).toBe("+2개 더보기");
    await userEvent.click(moreBtn);
    expect(dec10.querySelectorAll(".et-month-item")).toHaveLength(4);

    await userEvent.click(dec10.querySelector<HTMLButtonElement>(".et-month-day-num")!);
    expect(onMonthDayClick).toHaveBeenCalledWith(
      expect.objectContaining({ date: "2026-12-10", isToday: true }),
      expect.objectContaining({ via: "pointer" }),
    );

    await userEvent.click(dec10.querySelector<HTMLElement>('[data-item-id="m1"]')!);
    expect(onItemClick).toHaveBeenCalledTimes(1);

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
