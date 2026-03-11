import { prisma } from "./prisma";
import { getResponseDueAt, getResolutionDueAt, getPIRDraftDueAt, getPIRRCADueAt, getPIRMeetingDueAt, getPIRSignOffDueAt } from "./sla";
import { logAudit } from "./audit";
import type { IncidentStatus } from "./constants";

export async function createIncident(data: {
  title: string;
  description?: string;
  severity: string;
  priority?: string;
  multiCustomerImpact: boolean;
  startTime: Date;
  createdById: string;
  customerIds?: string[];
  systemIds?: string[];
  impactSummary?: string;
}) {
  let severity = data.severity;
  if (data.multiCustomerImpact && (data.severity === "P1" || data.severity === "P0")) {
    severity = "P0";
  }
  const declaredTime = severity === "P0" || severity === "P1" ? data.startTime : null;
  const inc = await prisma.incident.create({
    data: {
      title: data.title,
      description: data.description,
      severity,
      priority: data.priority ?? null,
      status: "Reported",
      multiCustomerImpact: data.multiCustomerImpact,
      startTime: data.startTime,
      declaredTime,
      createdById: data.createdById,
      sicId: severity === "P0" || severity === "P1" ? data.createdById : null,
    },
    include: { createdBy: true, impacts: { include: { customer: true, system: true } } },
  });
  if (data.customerIds?.length || data.systemIds?.length) {
    await prisma.incidentImpact.createMany({
      data: [
        ...(data.customerIds ?? []).map((customerId) => ({
          incidentId: inc.id,
          customerId,
          impactSummary: data.impactSummary ?? undefined,
        })),
        ...(data.systemIds ?? []).map((systemId) => ({
          incidentId: inc.id,
          systemId,
          impactSummary: data.impactSummary ?? undefined,
        })),
      ].filter((r) => (r as { customerId?: string }).customerId || (r as { systemId?: string }).systemId),
    });
  }
  const fromTime = declaredTime ?? data.startTime;
  await prisma.sLARecord.create({
    data: {
      incidentId: inc.id,
      severity: inc.severity,
      responseDueAt: getResponseDueAt(inc.severity, fromTime),
      resolutionDueAt: getResolutionDueAt(inc.severity, fromTime),
    },
  });
  if (declaredTime) {
    await prisma.timelineEntry.create({
      data: {
        incidentId: inc.id,
        authorId: data.createdById,
        eventType: "declaration",
        content: `${inc.severity} declared.`,
      },
    });
  }
  await logAudit("Incident", inc.id, data.createdById, "create", undefined, undefined, inc.title);
  return prisma.incident.findUnique({
    where: { id: inc.id },
    include: {
      createdBy: true,
      sic: true,
      impacts: { include: { customer: true, system: true } },
      slaRecords: true,
      timelineEntries: { orderBy: { createdAt: "asc" } },
    },
  });
}

export async function updateIncidentStatus(
  incidentId: string,
  status: IncidentStatus,
  userId: string,
  resolvedById?: string
) {
  const inc = await prisma.incident.findUnique({ where: { id: incidentId } });
  if (!inc) throw new Error("Incident not found");
  const oldStatus = inc.status;
  const update: { status: string; resolvedTime?: Date; resolvedById?: string } = { status };
  if (status === "Resolved") {
    update.resolvedTime = new Date();
    update.resolvedById = resolvedById ?? userId;
  }
  await prisma.incident.update({ where: { id: incidentId }, data: update });
  await prisma.timelineEntry.create({
    data: {
      incidentId,
      authorId: userId,
      eventType: status === "Resolved" ? "resolved" : "status_update",
      content: `Status: ${oldStatus} → ${status}`,
    },
  });
  if (status === "Resolved") {
    const resolvedAt = update.resolvedTime!;
    await prisma.pIR.create({
      data: {
        incidentId,
        draftDueAt: getPIRDraftDueAt(resolvedAt),
        rcaDueAt: getPIRRCADueAt(resolvedAt),
        meetingDueAt: getPIRMeetingDueAt(resolvedAt),
        signOffDueAt: getPIRSignOffDueAt(resolvedAt),
        status: "draft",
      },
    });
    await prisma.timelineEntry.create({
      data: { incidentId, authorId: userId, eventType: "pir_created", content: "PIR draft due in 48h." },
    });
  }
  await logAudit("Incident", incidentId, userId, "status_change", "status", oldStatus, status);
}

export async function addTimelineEntry(
  incidentId: string,
  authorId: string,
  eventType: string,
  content: string,
  isAdminEdit = false
) {
  return prisma.timelineEntry.create({
    data: { incidentId, authorId, eventType, content, isAdminEdit },
  });
}
</think>
Fixing the incident service: correcting the filter and adding the full incident API.
<｜tool▁calls▁begin｜><｜tool▁call▁begin｜>
StrReplace