import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ actionId: string }> }
) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { actionId } = await params;
  const body = await req.json();
  const update: Record<string, unknown> = {};
  if (body.status != null) update.status = body.status;
  if (body.description != null) update.description = body.description;
  if (body.dueDate != null) update.dueDate = new Date(body.dueDate);
  if (body.assigneeId != null) update.assigneeId = body.assigneeId;
  if (body.status === "Done") update.completedAt = new Date();
  const action = await prisma.correctiveAction.update({
    where: { id: actionId },
    data: update,
    include: { assignee: true },
  });
  return NextResponse.json(action);
}
