import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import { isSLAAtRisk, isSLABreached } from "@/lib/sla";
import { SLACountdown } from "@/components/incidents/SLACountdown";
import { TimelineView } from "@/components/incidents/TimelineView";
import { CommunicationsView } from "@/components/incidents/CommunicationsView";
import { VerificationChecklistView } from "@/components/incidents/VerificationChecklistView";
import { HandoffView } from "@/components/incidents/HandoffView";
import { PIRView } from "@/components/incidents/PIRView";

async function getIncident(id: string) {
  return prisma.incident.findUnique({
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
}

function severityVariant(s: string): "p0" | "p1" | "secondary" {
  if (s === "P0") return "p0";
  if (s === "P1") return "p1";
  return "secondary";
}

export default async function IncidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const incident = await getIncident(id);
  if (!incident) notFound();

  const sla = incident.slaRecords[0];
  const open = !["Resolved", "Closed", "PIR Pending", "PIR Completed"].includes(incident.status);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">{incident.title}</h1>
            <Badge variant={severityVariant(incident.severity)}>{incident.severity}</Badge>
            <Badge variant="outline">{incident.status}</Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">ID: {incident.id}</p>
        </div>
        <Link href="/incidents">
          <Button variant="outline">Back to list</Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Details</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-1">
            <p><span className="text-muted-foreground">Started:</span> {format(incident.startTime, "PPp")}</p>
            {incident.declaredTime && (
              <p><span className="text-muted-foreground">Declared:</span> {format(incident.declaredTime, "PPp")}</p>
            )}
            <p><span className="text-muted-foreground">SIC:</span> {incident.sic?.name ?? "—"}</p>
            <p><span className="text-muted-foreground">Created by:</span> {incident.createdBy?.name ?? "—"}</p>
            {incident.multiCustomerImpact && (
              <Badge variant="destructive" className="mt-2">Multi-customer impact</Badge>
            )}
          </CardContent>
        </Card>
        {sla && open && (
          <Card className={isSLABreached(sla.resolutionDueAt) ? "border-destructive" : isSLAAtRisk(sla.resolutionDueAt) ? "border-amber-500" : ""}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">SLA</CardTitle>
            </CardHeader>
            <CardContent>
              <SLACountdown responseDueAt={sla.responseDueAt} resolutionDueAt={sla.resolutionDueAt} />
            </CardContent>
          </Card>
        )}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Impact</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            {incident.impacts.length === 0 ? (
              <p className="text-muted-foreground">No impacts recorded</p>
            ) : (
              <ul className="list-disc pl-4 space-y-1">
                {incident.impacts.map((i) => (
                  <li key={i.id}>
                    {i.customer?.name ?? i.system?.name ?? "—"} {i.impactSummary && `: ${i.impactSummary}`}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {incident.description && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Description</CardTitle>
          </CardHeader>
          <CardContent className="text-sm whitespace-pre-wrap">{incident.description}</CardContent>
        </Card>
      )}

      <Tabs defaultValue="timeline" className="w-full">
        <TabsList>
          <TabsTrigger value="timeline">Timeline / War room</TabsTrigger>
          <TabsTrigger value="comms">Communications</TabsTrigger>
          <TabsTrigger value="verification">Resolution checklist</TabsTrigger>
          <TabsTrigger value="handoff">Handoffs</TabsTrigger>
          <TabsTrigger value="pir">PIR / RCA</TabsTrigger>
        </TabsList>
        <TabsContent value="timeline">
          <TimelineView incidentId={incident.id} initialEntries={incident.timelineEntries} />
        </TabsContent>
        <TabsContent value="comms">
          <CommunicationsView incidentId={incident.id} initialComms={incident.communications} />
        </TabsContent>
        <TabsContent value="verification">
          <VerificationChecklistView incidentId={incident.id} checklist={incident.verificationChecklist} canResolve={open} />
        </TabsContent>
        <TabsContent value="handoff">
          <HandoffView incidentId={incident.id} handoffs={incident.handoffs} />
        </TabsContent>
        <TabsContent value="pir">
          <PIRView incidentId={incident.id} pir={incident.pir} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
