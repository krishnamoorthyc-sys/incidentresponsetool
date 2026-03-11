import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { addTimelineEntry } from "@/lib/incident-service";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const entries = await prisma.timelineEntry.findMany({
    where: { incidentId: id },
    orderBy: { createdAt: "asc" },
    include: { author: { select: { id: true, name: true } } },
  });
  return NextResponse.json(entries);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json();
  const { eventType, content } = body;
  if (!eventType || !content) {
    return NextResponse.json({ error: "eventType and content required" }, { status: 400 });
  }
  const entry = await addTimelineEntry(id, user.id, String(eventType), String(content));
  return NextResponse.json(entry);
}
