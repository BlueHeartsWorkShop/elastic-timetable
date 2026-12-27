import {
  type CardPlacement,
  computeAgenda,
  computeMonthGrid,
  getGroupId,
  type ItemActionInfo,
  type MonthGridDay,
  type MonthViewOptions,
  type PinnedTopItem,
  resolveMessages,
  type TimetableItem,
  type TimetableView,
} from "@blueheartsworkshop/elastic-timetable";
import { defaultGetItemText, normalizeSelectedIds } from "@blueheartsworkshop/elastic-timetable/dom";
import { type KeyboardEvent, type MouseEvent, useMemo, useState } from "react";
import type { ElasticTimetableProps } from "./ElasticTimetable.js";

type NonTimetableView = Exclude<TimetableView, "timetable">;

function makeActionInfo(
  el: HTMLElement,
  via: "pointer" | "keyboard",
  event?: { readonly clientX: number; readonly clientY: number },
): ItemActionInfo {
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

export function MultiViewRenderer<T extends TimetableItem, P extends PinnedTopItem = PinnedTopItem>(
  props: ElasticTimetableProps<T, P> & { readonly view: NonTimetableView },
) {
  const {
    view,
    items,
    columns,
    start,
    end,
    nextDayColumn,
    collapsedGroupIds,
    timeAdapter,
    includeEmptyColumns,
    monthOptions,
    onMonthDayClick,
    selectedIds,
    itemClassName,
    getItemText = defaultGetItemText,
    onItemClick,
    onItemDoubleClick,
    messages,
    "aria-label": ariaLabel,
    dir,
    className,
    style,
  } = props;

  const resolvedMessages = useMemo(() => resolveMessages(messages), [messages]);
  const selectedSet = useMemo(() => new Set(normalizeSelectedIds(selectedIds)), [selectedIds]);
  const [hoveredGroupId, setHoveredGroupId] = useState<string | undefined>(undefined);
  const [expandedDates, setExpandedDates] = useState<ReadonlySet<string>>(() => new Set());

  const interactive = onItemClick !== undefined || onItemDoubleClick !== undefined;
  const rootLabel = ariaLabel ?? resolvedMessages.tableLabel;

  const handleItemClick = (item: T, columnId: string, carriedOver: boolean, event: MouseEvent<HTMLElement>) => {
    onItemClick?.(
      item,
      syntheticPlacement(item.id, columnId, carriedOver),
      makeActionInfo(event.currentTarget, "pointer", event.nativeEvent),
    );
  };
  const handleItemDoubleClick = (item: T, columnId: string, carriedOver: boolean, event: MouseEvent<HTMLElement>) => {
    onItemDoubleClick?.(
      item,
      syntheticPlacement(item.id, columnId, carriedOver),
      makeActionInfo(event.currentTarget, "pointer", event.nativeEvent),
    );
  };
  const handleItemKeyDown = (item: T, columnId: string, carriedOver: boolean, event: KeyboardEvent<HTMLElement>) => {
    if (!onItemClick) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onItemClick(
        item,
        syntheticPlacement(item.id, columnId, carriedOver),
        makeActionInfo(event.currentTarget, "keyboard"),
      );
    }
  };

  const itemClasses = (base: string, item: T): string => {
    const classes = [base];
    if (interactive) classes.push(`${base}--interactive`);
    if (selectedSet.has(item.id)) classes.push("et-card--selected");
    const gid = getGroupId(item);
    if (gid !== undefined && gid === hoveredGroupId) classes.push("et-card--group-linked");
    const custom = itemClassName?.(item);
    if (custom) classes.push(custom);
    return classes.join(" ");
  };

  const hoverProps = (item: T) => {
    const gid = getGroupId(item);
    if (gid === undefined) return {};
    return {
      onMouseEnter: () => setHoveredGroupId(gid),
      onMouseLeave: () => setHoveredGroupId((cur) => (cur === gid ? undefined : cur)),
      onFocus: () => setHoveredGroupId(gid),
      onBlur: () => setHoveredGroupId((cur) => (cur === gid ? undefined : cur)),
    };
  };

  if (view === "month") {
    const opts: MonthViewOptions<T> = monthOptions ?? {};
    const maxVisible = opts.maxVisibleItems ?? 3;
    const grid = computeMonthGrid(items, columns, {
      ...(opts.year === undefined ? {} : { year: opts.year }),
      ...(opts.month === undefined ? {} : { month: opts.month }),
      ...(opts.weekStartsOn === undefined ? {} : { weekStartsOn: opts.weekStartsOn }),
      ...(opts.today === undefined ? {} : { today: opts.today }),
      ...(opts.getItemDate === undefined ? {} : { getItemDate: opts.getItemDate }),
      start,
      end,
      ...(timeAdapter === undefined ? {} : { timeAdapter }),
    });
    const weekdayLabels = opts.weekdayLabels ?? resolvedMessages.monthWeekdays;

    const toggleExpandDate = (date: string) => {
      setExpandedDates((prev) => {
        const next = new Set(prev);
        if (next.has(date)) next.delete(date);
        else next.add(date);
        return next;
      });
    };

    const handleDayClick = (day: MonthGridDay<T>, event: MouseEvent<HTMLButtonElement>) => {
      onMonthDayClick?.(day, makeActionInfo(event.currentTarget, "pointer", event.nativeEvent));
    };

    return (
      <section
        className={["et", "et--month", className].filter(Boolean).join(" ")}
        style={style}
        dir={dir}
        aria-label={rootLabel}
        data-view="month"
        data-year={grid.year}
        data-month={grid.month}
      >
        <div className="et-month-weekdays">
          {grid.weekdays.map((dow) => (
            <div key={dow} className="et-month-weekday">
              {weekdayLabels[dow] ?? ""}
            </div>
          ))}
        </div>
        <div className="et-month-grid">
          {grid.weeks.flatMap((week) =>
            week.days.map((day) => {
              const isExpanded = expandedDates.has(day.date);
              const visibleEntries =
                !isExpanded && maxVisible > 0 && day.entries.length > maxVisible
                  ? day.entries.slice(0, maxVisible)
                  : day.entries;
              const hiddenCount = day.entries.length - visibleEntries.length;
              const dayClasses = [
                "et-month-day",
                !day.isCurrentMonth && "et-month-day--outside",
                day.isToday && "et-month-day--today",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <div key={day.date} className={dayClasses} data-date={day.date}>
                  <div className="et-month-day-header">
                    {onMonthDayClick ? (
                      <button
                        type="button"
                        className="et-month-day-num"
                        aria-label={`${day.day} (${day.date})`}
                        onClick={(e) => handleDayClick(day, e)}
                      >
                        {day.day}
                      </button>
                    ) : (
                      <span className="et-month-day-num">{day.day}</span>
                    )}
                  </div>
                  {visibleEntries.length > 0 && (
                    <ul className="et-month-day-list">
                      {visibleEntries.map((entry) => (
                        <li key={entry.item.id}>
                          {/* biome-ignore lint/a11y/noStaticElementInteractions: interactive attributes are applied conditionally when item handlers are provided */}
                          <div
                            className={itemClasses("et-month-item", entry.item)}
                            data-item-id={entry.item.id}
                            data-group-id={getGroupId(entry.item)}
                            role={interactive ? "button" : undefined}
                            tabIndex={interactive ? 0 : undefined}
                            onClick={onItemClick ? (e) => handleItemClick(entry.item, entry.date, false, e) : undefined}
                            onDoubleClick={
                              onItemDoubleClick
                                ? (e) => handleItemDoubleClick(entry.item, entry.date, false, e)
                                : undefined
                            }
                            onKeyDown={
                              onItemClick ? (e) => handleItemKeyDown(entry.item, entry.date, false, e) : undefined
                            }
                            {...hoverProps(entry.item)}
                          >
                            <span className="et-month-item-time">{entry.timeLabel}</span>
                            <span className="et-month-item-title">{getItemText(entry.item)}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                  {hiddenCount > 0 && (
                    <button type="button" className="et-month-more" onClick={() => toggleExpandDate(day.date)}>
                      {resolvedMessages.moreItemsLabel(hiddenCount)}
                    </button>
                  )}
                </div>
              );
            }),
          )}
        </div>
      </section>
    );
  }

  const isBoard = view === "board";
  const agenda = computeAgenda(items, columns, {
    start,
    end,
    ...(nextDayColumn === undefined ? {} : { nextDayColumn }),
    ...(collapsedGroupIds === undefined ? {} : { collapsedGroupIds }),
    ...(timeAdapter === undefined ? {} : { timeAdapter }),
    includeEmptyColumns: includeEmptyColumns ?? isBoard,
  });

  if (isBoard) {
    return (
      <section
        className={["et", "et--board", className].filter(Boolean).join(" ")}
        style={style}
        dir={dir}
        aria-label={rootLabel}
        data-view="board"
      >
        {agenda.groups.length === 0 ? (
          <div className="et-board-empty">{resolvedMessages.emptyState}</div>
        ) : (
          agenda.groups.map((group) => (
            <div key={group.column.id} className="et-board-column" data-column={group.column.id}>
              <div className="et-board-header">
                <span>{group.column.label}</span>
                <span className="et-board-count">{group.entries.length}</span>
              </div>
              {group.entries.length === 0 ? (
                <div className="et-board-empty">{resolvedMessages.emptyState}</div>
              ) : (
                <ul className="et-board-list">
                  {group.entries.map((entry) => (
                    <li key={`${entry.item.id}:${entry.carriedOver ? "c" : "p"}`}>
                      {/* biome-ignore lint/a11y/noStaticElementInteractions: interactive attributes are applied conditionally when item handlers are provided */}
                      <div
                        className={itemClasses("et-board-card", entry.item)}
                        data-item-id={entry.item.id}
                        data-group-id={getGroupId(entry.item)}
                        data-carried-over={entry.carriedOver ? "true" : undefined}
                        role={interactive ? "button" : undefined}
                        tabIndex={interactive ? 0 : undefined}
                        onClick={
                          onItemClick
                            ? (e) => handleItemClick(entry.item, entry.columnId, entry.carriedOver, e)
                            : undefined
                        }
                        onDoubleClick={
                          onItemDoubleClick
                            ? (e) => handleItemDoubleClick(entry.item, entry.columnId, entry.carriedOver, e)
                            : undefined
                        }
                        onKeyDown={
                          onItemClick
                            ? (e) => handleItemKeyDown(entry.item, entry.columnId, entry.carriedOver, e)
                            : undefined
                        }
                        {...hoverProps(entry.item)}
                      >
                        <div className="et-board-time">
                          <span>{entry.timeLabel}</span>
                          {entry.carriedOver && (
                            <span className="et-agenda-badge">{resolvedMessages.carriedOverLabel}</span>
                          )}
                        </div>
                        <div className="et-board-title">{getItemText(entry.item)}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))
        )}
      </section>
    );
  }

  return (
    <section
      className={["et", "et--agenda", className].filter(Boolean).join(" ")}
      style={style}
      dir={dir}
      aria-label={rootLabel}
      data-view="agenda"
    >
      {agenda.groups.length === 0 ? (
        <div className="et-agenda-empty">{resolvedMessages.emptyState}</div>
      ) : (
        agenda.groups.map((group) => (
          <div key={group.column.id} className="et-agenda-group" data-column={group.column.id}>
            <div className="et-agenda-header">
              <span>{group.column.label}</span>
              <span className="et-agenda-count">{group.entries.length}</span>
            </div>
            {group.entries.length === 0 ? (
              <div className="et-agenda-empty">{resolvedMessages.emptyState}</div>
            ) : (
              <ul className="et-agenda-list">
                {group.entries.map((entry) => (
                  <li key={`${entry.item.id}:${entry.carriedOver ? "c" : "p"}`}>
                    {/* biome-ignore lint/a11y/noStaticElementInteractions: interactive attributes are applied conditionally when item handlers are provided */}
                    <div
                      className={itemClasses("et-agenda-item", entry.item)}
                      data-item-id={entry.item.id}
                      data-group-id={getGroupId(entry.item)}
                      data-carried-over={entry.carriedOver ? "true" : undefined}
                      role={interactive ? "button" : undefined}
                      tabIndex={interactive ? 0 : undefined}
                      onClick={
                        onItemClick
                          ? (e) => handleItemClick(entry.item, entry.columnId, entry.carriedOver, e)
                          : undefined
                      }
                      onDoubleClick={
                        onItemDoubleClick
                          ? (e) => handleItemDoubleClick(entry.item, entry.columnId, entry.carriedOver, e)
                          : undefined
                      }
                      onKeyDown={
                        onItemClick
                          ? (e) => handleItemKeyDown(entry.item, entry.columnId, entry.carriedOver, e)
                          : undefined
                      }
                      {...hoverProps(entry.item)}
                    >
                      <span className="et-agenda-time">{entry.timeLabel}</span>
                      <span className="et-agenda-title">{getItemText(entry.item)}</span>
                      {entry.carriedOver && (
                        <span className="et-agenda-badge">{resolvedMessages.carriedOverLabel}</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))
      )}
    </section>
  );
}
