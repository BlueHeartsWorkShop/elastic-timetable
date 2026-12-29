import type { ColumnDef } from "../types.js";
import type { MonthViewOptions } from "../view.js";

export type TimetableViewSpec = "timetable" | "agenda" | "board" | "month";

export interface TimetableTimeAxisSpec {
  readonly start: string | number;
  readonly end: string | number;
  readonly stepMinutes: number;
}

export interface TimetableItemSpec {
  readonly id: string;
  readonly columnId: string;
  readonly start: string | number;
  readonly end: string | number;
  readonly title?: string;
  readonly groupId?: string;
  readonly meta?: Record<string, unknown>;
}

export type TimetableMonthOptionsSpec = Omit<MonthViewOptions, "getItemDate">;

export interface TimetableSpec {
  readonly version?: 1;
  readonly view?: TimetableViewSpec;
  readonly locale?: string;
  readonly timeAxis?: TimetableTimeAxisSpec;
  readonly columns: readonly ColumnDef[];
  readonly items?: readonly TimetableItemSpec[];
  readonly monthOptions?: TimetableMonthOptionsSpec;
}

export interface SpecValidationIssue {
  readonly path: string;
  readonly code: string;
  readonly message: string;
}

export class TimetableSpecError extends Error {
  readonly issues: readonly SpecValidationIssue[];

  constructor(issues: readonly SpecValidationIssue[]) {
    const detail = issues
      .slice(0, 3)
      .map((issue) => `${issue.path}: ${issue.message}`)
      .join("; ");
    const suffix = issues.length > 3 ? `; and ${issues.length - 3} more` : "";
    super(`Invalid timetable spec${detail ? ` (${detail}${suffix})` : ""}`);
    this.name = "TimetableSpecError";
    this.issues = issues;
  }
}
