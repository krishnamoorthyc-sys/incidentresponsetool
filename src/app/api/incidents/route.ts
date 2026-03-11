import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const severity = searchParams.get("severity");
  const search = searchParams.get("q") ?? "";

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (severity) where.severity = severity;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }

  const incidents = await prisma.incident.findMany({
    where,
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
      sic: { select: { id: true, name: true } },
      impacts: { include: { customer: true, system: true } },
      slaRecords: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json(incidents);
}

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { title, description, severity, priority, multiCustomerImpact, startTime, customerIds, systemIds, impactSummary } = body;
    const start = startTime ? new Date(startTime) : new Date();
    const { createIncident } = await import("@/lib/incident-service");
    const incident = await createIncident({
      title: String(title),
      description: description ? String(description) : undefined,
      severity: String(severity || "S3"),
      priority: priority ? String(priority) : undefined,
      multiCustomerImpact: Boolean(multiCustomerImpact),
      startTime: start,
      createdById: user.id,
      customerIds: Array.isArray(customerIds) ? customerIds : undefined,
      systemIds: Array.isArray(systemIds) ? systemIds : undefined,
      impactSummary: impactSummary ? String(impactSummary) : undefined,
    });
    return NextResponse.json(incident);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create incident" }, { status: 500 });
  }
}
