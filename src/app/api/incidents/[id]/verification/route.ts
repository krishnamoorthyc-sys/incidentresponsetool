import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { canResolveIncident } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const checklist = await prisma.verificationChecklist.findUnique({
    where: { incidentId: id },
  });
  if (!checklist) {
    return NextResponse.json({ checklist: null });
  }
  return NextResponse.json(checklist);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canResolveIncident(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const body = await req.json();
  const { fixDeployed, technicalMetricsGreen, endUserVerification, rollbackPlanLogged, stability15Min } = body;
  let checklist = await prisma.verificationChecklist.findUnique({ where: { incidentId: id } });
  const merged = {
    fixDeployed: typeof fixDeployed === "boolean" ? fixDeployed : checklist?.fixDeployed ?? false,
    technicalMetricsGreen: typeof technicalMetricsGreen === "boolean" ? technicalMetricsGreen : checklist?.technicalMetricsGreen ?? false,
    endUserVerification: typeof endUserVerification === "boolean" ? endUserVerification : checklist?.endUserVerification ?? false,
    rollbackPlanLogged: typeof rollbackPlanLogged === "boolean" ? rollbackPlanLogged : checklist?.rollbackPlanLogged ?? false,
    stability15Min: typeof stability15Min === "boolean" ? stability15Min : checklist?.stability15Min ?? false,
  };
  const allDone = merged.fixDeployed && merged.technicalMetricsGreen && merged.endUserVerification && merged.stability15Min;
  const data: Record<string, boolean | Date> = { ...merged };
  if (allDone) data.completedAt = new Date();

  if (!checklist) {
    checklist = await prisma.verificationChecklist.create({
      data: { incidentId: id, ...data },
    });
  } else {
    checklist = await prisma.verificationChecklist.update({
      where: { incidentId: id },
      data,
    });
  }
  return NextResponse.json(checklist);
}
