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
  const pir = await prisma.pIR.findUnique({
    where: { incidentId: id },
    include: { correctiveActionsList: { include: { assignee: true } } },
  });
  return NextResponse.json(pir);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json();
  const pir = await prisma.pIR.findUnique({ where: { incidentId: id } });
  if (!pir) return NextResponse.json({ error: "PIR not found" }, { status: 404 });
  const update: Record<string, unknown> = {};
  if (body.incidentSummary != null) update.incidentSummary = body.incidentSummary;
  if (body.incidentTimeline != null) update.incidentTimeline = body.incidentTimeline;
  if (body.rootCause != null) update.rootCause = body.rootCause;
  if (body.contributingFactors != null) update.contributingFactors = body.contributingFactors;
  if (body.correctiveActions != null) update.correctiveActions = body.correctiveActions;
  if (body.lessonsLearned != null) update.lessonsLearned = body.lessonsLearned;
  if (body.status != null) update.status = body.status;
  if (body.draftCompletedAt != null) update.draftCompletedAt = new Date(body.draftCompletedAt);
  if (body.rcaSentAt != null) update.rcaSentAt = new Date(body.rcaSentAt);
  if (body.meetingHeldAt != null) update.meetingHeldAt = new Date(body.meetingHeldAt);
  if (body.signedOffAt != null) update.signedOffAt = new Date(body.signedOffAt);
  const updated = await prisma.pIR.update({
    where: { incidentId: id },
    data: update,
    include: { correctiveActionsList: { include: { assignee: true } } },
  });
  return NextResponse.json(updated);
}
