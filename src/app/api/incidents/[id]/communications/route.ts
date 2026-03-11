import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { substituteTemplate, type TemplateVariables } from "@/lib/templates";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const list = await prisma.communication.findMany({
    where: { incidentId: id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(list);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const incident = await prisma.incident.findUnique({
    where: { id },
    include: { impacts: { include: { customer: true } } },
  });
  if (!incident) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = await req.json();
  const { type, channel, subject, body: rawBody, templateId } = body;
  let finalBody = String(rawBody || "");
  let finalSubject = subject ? String(subject) : "";
  if (templateId) {
    const template = await prisma.communicationTemplate.findUnique({ where: { id: templateId } });
    if (template) {
      const vars: TemplateVariables = {
        incidentTitle: incident.title,
        incidentId: incident.id,
        severity: incident.severity,
        impactSummary: incident.impacts.map((i) => i.impactSummary).filter(Boolean).join("; ") || undefined,
        currentStatus: incident.status,
        nextUpdateTime: "Within 60 minutes",
        startTime: incident.startTime.toISOString(),
        resolutionTime: incident.resolvedTime?.toISOString(),
      };
      finalBody = substituteTemplate(template.body, vars);
      finalSubject = template.subject ? substituteTemplate(template.subject, vars) : "";
    }
  }
  const comm = await prisma.communication.create({
    data: {
      incidentId: id,
      type: String(type || "internal_update"),
      channel: String(channel || "email"),
      subject: finalSubject,
      body: finalBody,
      templateId: templateId || null,
      createdById: user.id,
      sentAt: new Date(),
    },
  });
  return NextResponse.json(comm);
}
