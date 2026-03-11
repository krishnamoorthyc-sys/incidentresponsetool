import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { isSLAAtRisk, isSLABreached } from "@/lib/sla";

const OPEN_STATUSES = ["Reported", "Assessing", "Declared", "Investigating", "Mitigating", "Monitoring"];

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const open = await prisma.incident.findMany({
    where: { status: { in: OPEN_STATUSES } },
    include: { slaRecords: { orderBy: { createdAt: "desc" }, take: 1 } },
  });

  let slaAtRisk = 0;
  let slaBreached = 0;
  const now = new Date();
  for (const inc of open) {
    const sla = inc.slaRecords[0];
    if (!sla) continue;
    if (isSLABreached(sla.resolutionDueAt, now)) slaBreached++;
    else if (isSLAAtRisk(sla.resolutionDueAt, now)) slaAtRisk++;
  }

  const pirPending = await prisma.pIR.count({
    where: { status: { not: "completed" } },
  });

  const [openCount, p0Count, p1Count] = await Promise.all([
    prisma.incident.count({ where: { status: { in: OPEN_STATUSES } } }),
    prisma.incident.count({ where: { status: { in: OPEN_STATUSES }, severity: "P0" } }),
    prisma.incident.count({ where: { status: { in: OPEN_STATUSES }, severity: "P1" } }),
  ]);

  const last30Days = new Date();
  last30Days.setDate(last30Days.getDate() - 30);
  const incidentsByDay = await prisma.incident.groupBy({
    by: ["createdAt"],
    where: { createdAt: { gte: last30Days } },
    _count: true,
  });
  const bySeverity = await prisma.incident.groupBy({
    by: ["severity"],
    where: { createdAt: { gte: last30Days } },
    _count: true,
  });
  const bySystem = await prisma.incident.findMany({
    where: { createdAt: { gte: last30Days } },
    include: { impacts: { include: { system: true } } },
  });
  const systemCounts: Record<string, number> = {};
  for (const inc of bySystem) {
    for (const imp of inc.impacts) {
      if (imp.system) {
        systemCounts[imp.system.name] = (systemCounts[imp.system.name] || 0) + 1;
      }
    }
  }

  const resolvedLast30 = await prisma.incident.findMany({
    where: { status: "Resolved", resolvedTime: { gte: last30Days } },
    select: { startTime: true, declaredTime: true, resolvedTime: true },
  });
  let mtta = 0;
  let mttr = 0;
  if (resolvedLast30.length) {
    let sumAck = 0;
    let sumRes = 0;
    for (const inc of resolvedLast30) {
      const declared = inc.declaredTime ?? inc.startTime;
      sumAck += (declared.getTime() - inc.startTime.getTime()) / 60000;
      sumRes += (inc.resolvedTime!.getTime() - declared.getTime()) / 60000;
    }
    mtta = Math.round(sumAck / resolvedLast30.length);
    mttr = Math.round(sumRes / resolvedLast30.length);
  }

  return NextResponse.json({
    openCount,
    p0Count,
    p1Count,
    slaAtRisk,
    slaBreached,
    pirPending,
    mtta,
    mttr,
    bySeverity: bySeverity.map((s) => ({ severity: s.severity, count: s._count })),
    bySystem: Object.entries(systemCounts).map(([name, count]) => ({ name, count })),
    trend: incidentsByDay.length,
  });
}
