import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const incident = await prisma.incident.findUnique({
    where: { id },
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
      sic: { select: { id: true, name: true, email: true } },
      resolvedBy: { select: { id: true, name: true } },
      impacts: { include: { customer: true, system: true } },
      assignments: { include: { user: { select: { id: true, name: true, email: true } } } },
      timelineEntries: { orderBy: { createdAt: "asc" }, include: { author: { select: { name: true } } } },
      communications: true,
      verificationChecklist: true,
      handoffs: { include: { fromUser: true, toUser: true } },
      pir: { include: { correctiveActionsList: { include: { assignee: true } } } },
      slaRecords: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  if (!incident) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(incident);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { status, severity, priority, title, description } = body;

  const update: Record<string, unknown> = {};
  if (typeof status === "string") update.status = status;
  if (typeof severity === "string") update.severity = severity;
  if (typeof priority === "string") update.priority = priority;
  if (typeof title === "string") update.title = title;
  if (typeof description === "string") update.description = description;
  if (status === "Resolved") {
    update.resolvedTime = new Date();
    update.resolvedById = user.id;
  }

  const incident = await prisma.incident.update({
    where: { id },
    data: update,
    include: {
      createdBy: true,
      sic: true,
      impacts: { include: { customer: true, system: true } },
      slaRecords: true,
      timelineEntries: true,
    },
  });
  return NextResponse.json(incident);
}
