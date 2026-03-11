// Business rules: severity, SLA, statuses, roles

export const SEVERITIES = ["P0", "P1", "S2", "S3", "S4"] as const;
export type Severity = (typeof SEVERITIES)[number];

export const INCIDENT_STATUSES = [
  "Reported",
  "Assessing",
  "Declared",
  "Investigating",
  "Mitigating",
  "Monitoring",
  "Resolved",
  "Closed",
  "PIR Pending",
  "PIR Completed",
] as const;
export type IncidentStatus = (typeof INCIDENT_STATUSES)[number];

export const ROLES = [
  "Admin",
  "SIC",
  "OCE",
  "Comms Lead",
  "Stakeholder",
  "Product Manager",
  "Support Agent",
] as const;
export type RoleName = (typeof ROLES)[number];

// SLA: response (minutes), resolution (hours or business days)
export const SLA_BY_SEVERITY: Record<
  string,
  { responseMinutes: number; resolutionHours: number; resolutionBusinessDays?: number }
> = {
  P0: { responseMinutes: 15, resolutionHours: 4 },
  P1: { responseMinutes: 15, resolutionHours: 4 },
  S2: { responseMinutes: 30, resolutionHours: 24 },
  S3: { responseMinutes: 60, resolutionBusinessDays: 4 }, // 3-5 business days, use 4
  S4: { responseMinutes: 24 * 60, resolutionHours: 0 }, // resolution by priority queue
};

export const TIMELINE_EVENT_TYPES = [
  "declaration",
  "paging_triggered",
  "war_room_opened",
  "root_cause_update",
  "mitigation_update",
  "internal_comm_sent",
  "external_comm_sent",
  "verification_complete",
  "resolved",
  "closed",
  "pir_created",
] as const;

export const COMMUNICATION_TYPES = [
  "internal_update",
  "customer_initial",
  "customer_status",
  "resolution",
  "rca_delivery",
] as const;

export const PIR_DEADLINES = {
  draftHours: 48,
  rcaBusinessDays: 3,
  meetingWorkingDays: 5,
  signOffWorkingDays: 10,
};

export const STABILITY_MINUTES = 15;
