import {
  type CardPlacement,
  computeAgenda,
  computeMonthGrid,
  getGroupId,
  type ItemActionInfo,
  type TimetableItem,
  type TimetableMessages,
  type TimetableView,
} from "@blueheartsworkshop/elastic-timetable";
import { normalizeSelectedIds } from "@blueheartsworkshop/elastic-timetable/dom";
import type { Options } from "./options.js";

type NonTimetableView = Exclude<TimetableView, "timetable">;

function makeActionInfo(el: HTMLElement, via: "pointer" | "keyboard", event?: MouseEvent): ItemActionInfo {
  return {
    anchor: el,
    point: via === "pointer" && event ? { x: event.clientX, y: event.clientY } : null,
    via,
  };
}

function syntheticPlacement(itemId: string, column: string, carriedOver = false): CardPlacement {
  return {
    kind: "card",
    itemId,
    column,
    columnIndex: 0,
    row: 0,
    rowSpan: 1,
    line: 0,
    isFirst: true,
    isLast: true,
    clippedStart: false,
    clippedEnd: false,
    carriedOver,
  };
}

function setGroupHighlight(root: HTMLElement, groupId: string | undefined) {
  for (const el of root.querySelectorAll<HTMLElement>("[data-group-id]")) {
    el.classList.toggle("et-card--group-linked", groupId !== undefined && el.dataset.groupId === groupId);
  }
}

export function renderWcMultiView(
  doc: Document,
  view: NonTimetableView,
  options: Options,
  messages: TimetableMessages,
  ariaLabel: string | null,
  dir: string | null,
  expandedDates: Set<string>,
  onRerender: () => void,
): HTMLElement {
  const section = doc.createElement("section");
  section.className = `et et--${view}`;
  section.setAttribute("aria-label", ariaLabel ?? messages.tableLabel);
  section.dataset.view = view;
  if (dir) section.setAttribute("dir", dir);

  const selectedSet = new Set(normalizeSelectedIds(options.selectedIds));
  const interactive = options.onItemClick !== undefined || options.onItemDoubleClick !== undefined;

  const configureItemEl = (
    el: HTMLElement,
    baseClass: string,
    item: TimetableItem,
    columnId: string,
    carriedOver: boolean,
  ) => {
    const classes = [baseClass];
    if (interactive) classes.push(`${baseClass}--interactive`);
    if (selectedSet.has(item.id)) classes.push("et-card--selected");
    const custom = options.itemClassName?.(item);
    if (custom) classes.push(custom);
    el.className = classes.join(" ");
    el.dataset.itemId = item.id;
    const gid = getGroupId(item);
    if (gid !== undefined) {
      el.dataset.groupId = gid;
      el.addEventListener("mouseenter", () => setGroupHighlight(section, gid));
      el.addEventListener("mouseleave", () => setGroupHighlight(section, undefined));
      el.addEventListener("focus", () => setGroupHighlight(section, gid));
      el.addEventListener("blur", () => setGroupHighlight(section, undefined));
    }
    if (carriedOver) el.dataset.carriedOver = "true";
    if (interactive) {
      el.setAttribute("role", "button");
      el.tabIndex = 0;
    }
    if (options.onItemClick) {
      const clickHandler = options.onItemClick;
      el.addEventListener("click", (event: MouseEvent) => {
        clickHandler(item, syntheticPlacement(item.id, columnId, carriedOver), makeActionInfo(el, "pointer", event));
      });
      el.addEventListener("keydown", (event: KeyboardEvent) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          clickHandler(item, syntheticPlacement(item.id, columnId, carriedOver), makeActionInfo(el, "keyboard"));
        }
      });
    }
    if (options.onItemDoubleClick) {
      const dblHandler = options.onItemDoubleClick;
      el.addEventListener("dblclick", (event: MouseEvent) => {
        dblHandler(item, syntheticPlacement(item.id, columnId, carriedOver), makeActionInfo(el, "pointer", event));
      });
    }
  };

  if (view === "month") {
    const opts = options.monthOptions ?? {};
    const maxVisible = opts.maxVisibleItems ?? 3;
    const grid = computeMonthGrid(options.items, options.columns, {
      ...(opts.year === undefined ? {} : { year: opts.year }),
      ...(opts.month === undefined ? {} : { month: opts.month }),
      ...(opts.weekStartsOn === undefined ? {} : { weekStartsOn: opts.weekStartsOn }),
      ...(opts.today === undefined ? {} : { today: opts.today }),
      ...(opts.getItemDate === undefined ? {} : { getItemDate: opts.getItemDate }),
      start: options.start,
      end: options.end,
      ...(options.timeAdapter === undefined ? {} : { timeAdapter: options.timeAdapter }),
    });
    section.dataset.year = String(grid.year);
    section.dataset.month = String(grid.month);

    const weekdayLabels = opts.weekdayLabels ?? messages.monthWeekdays;
    const weekdaysRow = doc.createElement("div");
    weekdaysRow.className = "et-month-weekdays";
    for (const dow of grid.weekdays) {
      const cell = doc.createElement("div");
      cell.className = "et-month-weekday";
      cell.textContent = weekdayLabels[dow] ?? "";
      weekdaysRow.append(cell);
    }
    section.append(weekdaysRow);

    const gridEl = doc.createElement("div");
    gridEl.className = "et-month-grid";
    for (const week of grid.weeks) {
      for (const day of week.days) {
        const dayEl = doc.createElement("div");
        const dayClasses = ["et-month-day"];
        if (!day.isCurrentMonth) dayClasses.push("et-month-day--outside");
        if (day.isToday) dayClasses.push("et-month-day--today");
        dayEl.className = dayClasses.join(" ");
        dayEl.dataset.date = day.date;

        const headerEl = doc.createElement("div");
        headerEl.className = "et-month-day-header";
        if (options.onMonthDayClick) {
          const btn = doc.createElement("button");
          btn.type = "button";
          btn.className = "et-month-day-num";
          btn.setAttribute("aria-label", `${day.day} (${day.date})`);
          btn.textContent = String(day.day);
          const dayClick = options.onMonthDayClick;
          btn.addEventListener("click", (event: MouseEvent) => dayClick(day, makeActionInfo(btn, "pointer", event)));
          headerEl.append(btn);
        } else {
          const span = doc.createElement("span");
          span.className = "et-month-day-num";
          span.textContent = String(day.day);
          headerEl.append(span);
        }
        dayEl.append(headerEl);

        const isExpanded = expandedDates.has(day.date);
        const visibleEntries =
          !isExpanded && maxVisible > 0 && day.entries.length > maxVisible
            ? day.entries.slice(0, maxVisible)
            : day.entries;
        const hiddenCount = day.entries.length - visibleEntries.length;

        if (visibleEntries.length > 0) {
          const ul = doc.createElement("ul");
          ul.className = "et-month-day-list";
          for (const entry of visibleEntries) {
            const li = doc.createElement("li");
            const itemEl = doc.createElement("div");
            configureItemEl(itemEl, "et-month-item", entry.item, entry.date, false);
            const timeEl = doc.createElement("span");
            timeEl.className = "et-month-item-time";
            timeEl.textContent = entry.timeLabel;
            const titleEl = doc.createElement("span");
            titleEl.className = "et-month-item-title";
            titleEl.textContent = options.getItemText(entry.item);
            itemEl.append(timeEl, titleEl);
            li.append(itemEl);
            ul.append(li);
          }
          dayEl.append(ul);
        }

        if (hiddenCount > 0) {
          const moreBtn = doc.createElement("button");
          moreBtn.type = "button";
          moreBtn.className = "et-month-more";
          moreBtn.textContent = messages.moreItemsLabel(hiddenCount);
          moreBtn.addEventListener("click", () => {
            if (expandedDates.has(day.date)) expandedDates.delete(day.date);
            else expandedDates.add(day.date);
            onRerender();
          });
          dayEl.append(moreBtn);
        }

        gridEl.append(dayEl);
      }
    }
    section.append(gridEl);
    return section;
  }

  const isBoard = view === "board";
  const agenda = computeAgenda(options.items, options.columns, {
    start: options.start,
    end: options.end,
    ...(options.nextDayColumn === undefined ? {} : { nextDayColumn: options.nextDayColumn }),
    ...(options.collapsedGroupIds === undefined ? {} : { collapsedGroupIds: options.collapsedGroupIds }),
    ...(options.timeAdapter === undefined ? {} : { timeAdapter: options.timeAdapter }),
    includeEmptyColumns: options.includeEmptyColumns ?? isBoard,
  });

  if (agenda.groups.length === 0) {
    const emptyEl = doc.createElement("div");
    emptyEl.className = isBoard ? "et-board-empty" : "et-agenda-empty";
    emptyEl.textContent = messages.emptyState;
    section.append(emptyEl);
    return section;
  }

  for (const group of agenda.groups) {
    const groupEl = doc.createElement("div");
    groupEl.className = isBoard ? "et-board-column" : "et-agenda-group";
    groupEl.dataset.column = group.column.id;

    const headerEl = doc.createElement("div");
    headerEl.className = isBoard ? "et-board-header" : "et-agenda-header";
    const labelSpan = doc.createElement("span");
    labelSpan.textContent = group.column.label;
    const countSpan = doc.createElement("span");
    countSpan.className = isBoard ? "et-board-count" : "et-agenda-count";
    countSpan.textContent = String(group.entries.length);
    headerEl.append(labelSpan, countSpan);
    groupEl.append(headerEl);

    if (group.entries.length === 0) {
      const emptyEl = doc.createElement("div");
      emptyEl.className = isBoard ? "et-board-empty" : "et-agenda-empty";
      emptyEl.textContent = messages.emptyState;
      groupEl.append(emptyEl);
    } else {
      const ul = doc.createElement("ul");
      ul.className = isBoard ? "et-board-list" : "et-agenda-list";
      for (const entry of group.entries) {
        const li = doc.createElement("li");
        const itemEl = doc.createElement("div");
        configureItemEl(
          itemEl,
          isBoard ? "et-board-card" : "et-agenda-item",
          entry.item,
          entry.columnId,
          entry.carriedOver,
        );

        if (isBoard) {
          const timeRow = doc.createElement("div");
          timeRow.className = "et-board-time";
          const timeSpan = doc.createElement("span");
          timeSpan.textContent = entry.timeLabel;
          timeRow.append(timeSpan);
          if (entry.carriedOver) {
            const badge = doc.createElement("span");
            badge.className = "et-agenda-badge";
            badge.textContent = messages.carriedOverLabel;
            timeRow.append(badge);
          }
          const titleEl = doc.createElement("div");
          titleEl.className = "et-board-title";
          titleEl.textContent = options.getItemText(entry.item);
          itemEl.append(timeRow, titleEl);
        } else {
          const timeSpan = doc.createElement("span");
          timeSpan.className = "et-agenda-time";
          timeSpan.textContent = entry.timeLabel;
          const titleSpan = doc.createElement("span");
          titleSpan.className = "et-agenda-title";
          titleSpan.textContent = options.getItemText(entry.item);
          itemEl.append(timeSpan, titleSpan);
          if (entry.carriedOver) {
            const badge = doc.createElement("span");
            badge.className = "et-agenda-badge";
            badge.textContent = messages.carriedOverLabel;
            itemEl.append(badge);
          }
        }

        li.append(itemEl);
        ul.append(li);
      }
      groupEl.append(ul);
    }

    section.append(groupEl);
  }

  return section;
}
