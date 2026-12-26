export type { AvailableSlot, FindAvailableSlotsOptions } from "@blueheartsworkshop/elastic-timetable";
export * from "@blueheartsworkshop/elastic-timetable";
export { findAvailableSlots } from "@blueheartsworkshop/elastic-timetable";

import RawElasticTimetable from "./ElasticTimetable.svelte";
import type { ElasticTimetableComponent } from "./types.js";

export const ElasticTimetable: ElasticTimetableComponent = RawElasticTimetable as unknown as ElasticTimetableComponent;
export type { ElasticTimetableComponent, ElasticTimetableProps } from "./types.js";
