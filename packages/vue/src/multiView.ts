import {
  type CardPlacement,
  computeAgenda,
  computeMonthGrid,
  getGroupId,
  type ItemActionInfo,
  type MonthGridDay,
  type MonthViewOptions,
  type TimetableItem,
  type TimetableMessages,
  type TimetableView,
} from "@blueheartsworkshop/elastic-timetable";
import { defaultGetItemText } from "@blueheartsworkshop/elastic-timetable/dom";
import { h, type Ref, type VNode } from "vue";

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

export interface VueMultiViewContext {
  readonly view: NonTimetableView;
  readonly items: readonly TimetableItem[];
  readonly columns: readonly import("@blueheartsworkshop/elastic-timetable").ColumnDef[];
  readonly start: import("@blueheartsworkshop/elastic-timetable").TimeInput;
  readonly end: import("@blueheartsworkshop/elastic-timetable").TimeInput;
  readonly nextDayColumn?: import("@blueheartsworkshop/elastic-timetable").NextDayColumnOption | undefined;
  readonly collapsedGroupIds?: readonly string[] | undefined;
  readonly timeAdapter?: import("@blueheartsworkshop/elastic-timetable").TimeAdapter | undefined;
  readonly includeEmptyColumns?: boolean | undefined;
  readonly monthOptions?: MonthViewOptions<TimetableItem> | undefined;
  readonly onMonthDayClick?: ((day: MonthGridDay<TimetableItem>, info: ItemActionInfo) => void) | undefined;
  readonly getItemText: (item: TimetableItem) => string;
  readonly itemClassName?: ((item: TimetableItem) => string | undefined) | undefined;
  readonly onItemClick?: ((item: TimetableItem, placement: CardPlacement, info: ItemActionInfo) => void) | undefined;
  readonly onItemDoubleClick?:
    | ((item: TimetableItem, placement: CardPlacement, info: ItemActionInfo) => void)
    | undefined;
  readonly attrs: Record<string, unknown>;
  readonly resolvedMessages: TimetableMessages;
  readonly selectedSet: ReadonlySet<string>;
  readonly hoveredGroupId: Ref<string | undefined>;
  readonly expandedDates: Ref<Set<string>>;
}

export function renderVueMultiView(ctx: VueMultiViewContext): VNode {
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
    getItemText = defaultGetItemText,
    itemClassName,
    onItemClick,
    onItemDoubleClick,
    attrs,
    resolvedMessages,
    selectedSet,
    hoveredGroupId,
    expandedDates,
  } = ctx;

  const interactive = onItemClick !== undefined || onItemDoubleClick !== undefined;
  const rootLabel = (attrs["aria-label"] as string | undefined) ?? resolvedMessages.tableLabel;
  const { class: attrClass, style: attrStyle, ...restAttrs } = attrs;

  const itemClasses = (base: string, item: TimetableItem): string => {
    const classes = [base];
    if (interactive) classes.push(`${base}--interactive`);
    if (selectedSet.has(item.id)) classes.push("et-card--selected");
    const gid = getGroupId(item);
    if (gid !== undefined && gid === hoveredGroupId.value) classes.push("et-card--group-linked");
    const custom = itemClassName?.(item);
    if (custom) classes.push(custom);
    return classes.join(" ");
  };

  const makeItemListeners = (item: TimetableItem, columnId: string, carriedOver: boolean) => {
    const gid = getGroupId(item);
    const props: Record<string, unknown> = {
      "data-item-id": item.id,
      "data-group-id": gid,
      role: interactive ? "button" : undefined,
      tabindex: interactive ? 0 : undefined,
    };
    if (onItemClick) {
      props.onClick = (event: MouseEvent) => {
        const el = event.currentTarget as HTMLElement;
        onItemClick(item, syntheticPlacement(item.id, columnId, carriedOver), makeActionInfo(el, "pointer", event));
      };
      props.onKeydown = (event: KeyboardEvent) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          const el = event.currentTarget as HTMLElement;
          onItemClick(item, syntheticPlacement(item.id, columnId, carriedOver), makeActionInfo(el, "keyboard"));
        }
      };
    }
    if (onItemDoubleClick) {
      props.onDblclick = (event: MouseEvent) => {
        const el = event.currentTarget as HTMLElement;
        onItemDoubleClick(
          item,
          syntheticPlacement(item.id, columnId, carriedOver),
          makeActionInfo(el, "pointer", event),
        );
      };
    }
    if (gid !== undefined) {
      props.onMouseenter = () => {
        hoveredGroupId.value = gid;
      };
      props.onMouseleave = () => {
        if (hoveredGroupId.value === gid) hoveredGroupId.value = undefined;
      };
      props.onFocus = () => {
        hoveredGroupId.value = gid;
      };
      props.onBlur = () => {
        if (hoveredGroupId.value === gid) hoveredGroupId.value = undefined;
      };
    }
    return props;
  };

  if (view === "month") {
    const opts = monthOptions ?? {};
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
      const next = new Set(expandedDates.value);
      if (next.has(date)) next.delete(date);
      else next.add(date);
      expandedDates.value = next;
    };

    return h(
      "section",
      {
        ...restAttrs,
        class: ["et", "et--month", attrClass],
        style: attrStyle,
        "aria-label": rootLabel,
        "data-view": "month",
        "data-year": grid.year,
        "data-month": grid.month,
      },
      [
        h(
          "div",
          { class: "et-month-weekdays" },
          grid.weekdays.map((dow) => h("div", { key: dow, class: "et-month-weekday" }, weekdayLabels[dow] ?? "")),
        ),
        h(
          "div",
          { class: "et-month-grid" },
          grid.weeks.flatMap((week) =>
            week.days.map((day) => {
              const isExpanded = expandedDates.value.has(day.date);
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

              return h("div", { key: day.date, class: dayClasses, "data-date": day.date }, [
                h("div", { class: "et-month-day-header" }, [
                  onMonthDayClick
                    ? h(
                        "button",
                        {
                          type: "button",
                          class: "et-month-day-num",
                          "aria-label": `${day.day} (${day.date})`,
                          onClick: (e: MouseEvent) =>
                            onMonthDayClick(day, makeActionInfo(e.currentTarget as HTMLElement, "pointer", e)),
                        },
                        String(day.day),
                      )
                    : h("span", { class: "et-month-day-num" }, String(day.day)),
                ]),
                visibleEntries.length > 0
                  ? h(
                      "ul",
                      { class: "et-month-day-list" },
                      visibleEntries.map((entry) =>
                        h("li", { key: entry.item.id }, [
                          h(
                            "div",
                            {
                              class: itemClasses("et-month-item", entry.item),
                              ...makeItemListeners(entry.item, entry.date, false),
                            },
                            [
                              h("span", { class: "et-month-item-time" }, entry.timeLabel),
                              h("span", { class: "et-month-item-title" }, getItemText(entry.item)),
                            ],
                          ),
                        ]),
                      ),
                    )
                  : null,
                hiddenCount > 0
                  ? h(
                      "button",
                      {
                        type: "button",
                        class: "et-month-more",
                        onClick: () => toggleExpandDate(day.date),
                      },
                      resolvedMessages.moreItemsLabel(hiddenCount),
                    )
                  : null,
              ]);
            }),
          ),
        ),
      ],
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
    return h(
      "section",
      {
        ...restAttrs,
        class: ["et", "et--board", attrClass],
        style: attrStyle,
        "aria-label": rootLabel,
        "data-view": "board",
      },
      agenda.groups.length === 0
        ? [h("div", { class: "et-board-empty" }, resolvedMessages.emptyState)]
        : agenda.groups.map((group) =>
            h("div", { key: group.column.id, class: "et-board-column", "data-column": group.column.id }, [
              h("div", { class: "et-board-header" }, [
                h("span", group.column.label),
                h("span", { class: "et-board-count" }, String(group.entries.length)),
              ]),
              group.entries.length === 0
                ? h("div", { class: "et-board-empty" }, resolvedMessages.emptyState)
                : h(
                    "ul",
                    { class: "et-board-list" },
                    group.entries.map((entry) =>
                      h("li", { key: `${entry.item.id}:${entry.carriedOver ? "c" : "p"}` }, [
                        h(
                          "div",
                          {
                            class: itemClasses("et-board-card", entry.item),
                            "data-carried-over": entry.carriedOver ? "true" : undefined,
                            ...makeItemListeners(entry.item, entry.columnId, entry.carriedOver),
                          },
                          [
                            h("div", { class: "et-board-time" }, [
                              h("span", entry.timeLabel),
                              entry.carriedOver
                                ? h("span", { class: "et-agenda-badge" }, resolvedMessages.carriedOverLabel)
                                : null,
                            ]),
                            h("div", { class: "et-board-title" }, getItemText(entry.item)),
                          ],
                        ),
                      ]),
                    ),
                  ),
            ]),
          ),
    );
  }

  return h(
    "section",
    {
      ...restAttrs,
      class: ["et", "et--agenda", attrClass],
      style: attrStyle,
      "aria-label": rootLabel,
      "data-view": "agenda",
    },
    agenda.groups.length === 0
      ? [h("div", { class: "et-agenda-empty" }, resolvedMessages.emptyState)]
      : agenda.groups.map((group) =>
          h("div", { key: group.column.id, class: "et-agenda-group", "data-column": group.column.id }, [
            h("div", { class: "et-agenda-header" }, [
              h("span", group.column.label),
              h("span", { class: "et-agenda-count" }, String(group.entries.length)),
            ]),
            group.entries.length === 0
              ? h("div", { class: "et-agenda-empty" }, resolvedMessages.emptyState)
              : h(
                  "ul",
                  { class: "et-agenda-list" },
                  group.entries.map((entry) =>
                    h("li", { key: `${entry.item.id}:${entry.carriedOver ? "c" : "p"}` }, [
                      h(
                        "div",
                        {
                          class: itemClasses("et-agenda-item", entry.item),
                          "data-carried-over": entry.carriedOver ? "true" : undefined,
                          ...makeItemListeners(entry.item, entry.columnId, entry.carriedOver),
                        },
                        [
                          h("span", { class: "et-agenda-time" }, entry.timeLabel),
                          h("span", { class: "et-agenda-title" }, getItemText(entry.item)),
                          entry.carriedOver
                            ? h("span", { class: "et-agenda-badge" }, resolvedMessages.carriedOverLabel)
                            : null,
                        ],
                      ),
                    ]),
                  ),
                ),
          ]),
        ),
  );
}
