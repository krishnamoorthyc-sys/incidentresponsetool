import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ pirId: string }> }
) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { pirId } = await params;
  const body = await req.json();
  const { description, dueDate, assigneeId } = body;
  const action = await prisma.correctiveAction.create({
    data: {
      pirId,
      description: String(description),
      dueDate: new Date(dueDate),
      assigneeId: assigneeId || null,
      status: "Open",
    },
    include: { assignee: true },
  });
  return NextResponse.json(action);
}
