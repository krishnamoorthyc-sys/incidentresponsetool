import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { canResolveIncident } from "@/lib/auth";
import { updateIncidentStatus } from "@/lib/incident-service";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canResolveIncident(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const checklist = await prisma.verificationChecklist.findUnique({
    where: { incidentId: id },
  });
  if (!checklist || !checklist.fixDeployed || !checklist.technicalMetricsGreen || !checklist.endUserVerification || !checklist.stability15Min) {
    return NextResponse.json(
      { error: "Resolution checklist must be complete before resolving" },
      { status: 400 }
    );
  }
  await updateIncidentStatus(id, "Resolved", user.id, user.id);
  const incident = await prisma.incident.findUnique({
    where: { id },
    include: { pir: true, slaRecords: true },
  });
  return NextResponse.json(incident);
}
