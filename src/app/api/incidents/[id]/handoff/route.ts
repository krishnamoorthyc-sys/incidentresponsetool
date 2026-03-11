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
  const handoffs = await prisma.handoff.findMany({
    where: { incidentId: id },
    include: { fromUser: true, toUser: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(handoffs);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json();
  const {
    toUserId,
    handoffType,
    confirmedRootCause,
    activeMitigation,
    nextUpdateTime,
    systemStability,
    riskyChangesRollbacks,
    outstandingQuestions,
  } = body;
  const handoff = await prisma.handoff.create({
    data: {
      incidentId: id,
      fromUserId: user.id,
      toUserId: String(toUserId),
      handoffType: String(handoffType || "SIC"),
      confirmedRootCause: confirmedRootCause ?? null,
      activeMitigation: activeMitigation ?? null,
      nextUpdateTime: nextUpdateTime ? new Date(nextUpdateTime) : null,
      systemStability: systemStability ?? null,
      riskyChangesRollbacks: riskyChangesRollbacks ?? null,
      outstandingQuestions: outstandingQuestions ?? null,
    },
    include: { fromUser: true, toUser: true },
  });
  return NextResponse.json(handoff);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json();
  const handoffId = body.handoffId;
  if (!handoffId) return NextResponse.json({ error: "handoffId required" }, { status: 400 });
  const handoff = await prisma.handoff.findFirst({
    where: { id: handoffId, incidentId: id, toUserId: user.id },
  });
  if (!handoff) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.handoff.update({
    where: { id: handoffId },
    data: { acknowledgedAt: new Date() },
  });
  return NextResponse.json({ ok: true });
}
