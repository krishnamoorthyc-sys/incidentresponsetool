import { addMinutes, addHours, addBusinessDays } from "date-fns";
import { SLA_BY_SEVERITY, PIR_DEADLINES } from "./constants";

export function getResponseDueAt(severity: string, fromTime: Date): Date {
  const config = SLA_BY_SEVERITY[severity];
  if (!config) return addHours(fromTime, 24);
  return addMinutes(fromTime, config.responseMinutes);
}

export function getResolutionDueAt(severity: string, fromTime: Date): Date {
  const config = SLA_BY_SEVERITY[severity];
  if (!config) return addHours(fromTime, 24);
  if (config.resolutionBusinessDays) {
    return addBusinessDays(fromTime, config.resolutionBusinessDays);
  }
  return addHours(fromTime, config.resolutionHours);
}

export function getPIRDraftDueAt(resolvedAt: Date): Date {
  return addHours(resolvedAt, PIR_DEADLINES.draftHours);
}

export function getPIRRCADueAt(resolvedAt: Date): Date {
  return addBusinessDays(resolvedAt, PIR_DEADLINES.rcaBusinessDays);
}

export function getPIRMeetingDueAt(resolvedAt: Date): Date {
  return addBusinessDays(resolvedAt, PIR_DEADLINES.meetingWorkingDays);
}

export function getPIRSignOffDueAt(resolvedAt: Date): Date {
  return addBusinessDays(resolvedAt, PIR_DEADLINES.signOffWorkingDays);
}

export function isSLAAtRisk(dueAt: Date, now: Date = new Date()): boolean {
  const fifteenMins = 15 * 60 * 1000;
  return dueAt.getTime() - now.getTime() <= fifteenMins && dueAt > now;
}

export function isSLABreached(dueAt: Date, now: Date = new Date()): boolean {
  return now > dueAt;
}
