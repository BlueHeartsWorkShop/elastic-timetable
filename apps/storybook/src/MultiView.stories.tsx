import {
  type ColumnDef,
  ElasticTimetable,
  enMessages,
  koMessages,
  type TimetableItem,
  type TimetableView,
} from "@blueheartsworkshop/elastic-timetable-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Bi } from "./i18n";

interface Booking extends TimetableItem {
  readonly title: string;
}

const columns: ColumnDef[] = [
  { id: "room-a", label: "Studio A" },
  { id: "room-b", label: "Studio B" },
  { id: "room-c", label: "Fitting" },
];

const items: Booking[] = [
  { id: "1", column: "room-a", start: "09:00", end: "09:40", title: "Kim · Portrait", groupId: "vip" },
  { id: "2", column: "room-a", start: "09:00", end: "09:20", title: "Lee · ID Photo" },
  { id: "3", column: "room-b", start: "09:30", end: "10:10", title: "Park · Family", groupId: "vip" },
  { id: "4", column: "room-c", start: "10:00", end: "10:30", title: "Choi · Fitting" },
  { id: "5", column: "room-b", start: "22:30", end: "00:30", title: "Night Prep" },
];

const monthItems: Booking[] = [
  { id: "m1", column: "2026-12-03", start: "09:00", end: "10:00", title: "Studio Kickoff" },
  { id: "m2", column: "2026-12-10", start: "09:00", end: "09:30", title: "Kim · Portrait", groupId: "vip" },
  { id: "m3", column: "2026-12-10", start: "10:00", end: "11:00", title: "Lee · Lookbook" },
  { id: "m4", column: "2026-12-10", start: "11:30", end: "12:00", title: "Park · Retouch", groupId: "vip" },
  { id: "m5", column: "2026-12-10", start: "14:00", end: "15:00", title: "Choi · Delivery" },
  { id: "m6", column: "2026-12-18", start: "13:00", end: "14:30", title: "Campaign Shoot" },
  { id: "m7", column: "2026-12-24", start: "16:00", end: "18:00", title: "Holiday Wrap" },
];

const meta: Meta<typeof ElasticTimetable> = {
  title: "Features/Multi-View",
  component: ElasticTimetable,
};

export default meta;
type Story = StoryObj<typeof meta>;

export const ViewSwitcher: Story = {
  render: (_args, context) => {
    const isKo = context.globals.locale === "ko";
    const [view, setView] = useState<TimetableView>("timetable");
    const [note, setNote] = useState<string>("");
    const views: { value: TimetableView; en: string; ko: string }[] = [
      { value: "timetable", en: "Timetable", ko: "시간표" },
      { value: "agenda", en: "Agenda", ko: "아젠다" },
      { value: "board", en: "Board", ko: "보드" },
      { value: "month", en: "Month", ko: "월간" },
    ];

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
          {views.map((v) => (
            <button
              key={v.value}
              type="button"
              onClick={() => setView(v.value)}
              style={{
                padding: "0.375rem 0.75rem",
                borderRadius: "6px",
                border: "1px solid #cbd5e1",
                background: view === v.value ? "#0969da" : "#ffffff",
                color: view === v.value ? "#ffffff" : "#1f2328",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              <Bi en={v.en} ko={v.ko} />
            </button>
          ))}
          {note && <span style={{ fontSize: "0.875rem", color: "#57606a" }}>{note}</span>}
        </div>
        <ElasticTimetable
          view={view}
          items={view === "month" ? monthItems : items}
          columns={columns}
          start="09:00"
          end="11:00"
          step={15}
          messages={isKo ? koMessages : enMessages}
          monthOptions={{ year: 2026, month: 12, today: "2026-12-10", maxVisibleItems: 2 }}
          onItemClick={(it) => setNote(`Clicked: ${(it as Booking).title}`)}
          onMonthDayClick={(day) => setNote(`Day: ${day.date} (${day.entries.length})`)}
        />
      </div>
    );
  },
};

export const AgendaView: Story = {
  render: (_args, context) => (
    <ElasticTimetable
      view="agenda"
      items={items}
      columns={columns}
      start="00:00"
      end="24:00"
      step={30}
      nextDayColumn={(id) => (id === "room-b" ? "room-c" : undefined)}
      messages={context.globals.locale === "ko" ? koMessages : enMessages}
    />
  ),
};

export const BoardView: Story = {
  render: (_args, context) => (
    <ElasticTimetable
      view="board"
      items={items.slice(0, 4)}
      columns={columns}
      start="09:00"
      end="11:00"
      step={15}
      messages={context.globals.locale === "ko" ? koMessages : enMessages}
    />
  ),
};

export const MonthView: Story = {
  render: (_args, context) => (
    <ElasticTimetable
      view="month"
      items={monthItems}
      columns={[]}
      start="00:00"
      end="24:00"
      step={60}
      monthOptions={{ year: 2026, month: 12, today: "2026-12-10", maxVisibleItems: 2 }}
      messages={context.globals.locale === "ko" ? koMessages : enMessages}
    />
  ),
};
