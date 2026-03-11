import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { IncidentListFilters } from "@/components/incidents/IncidentListFilters";
import { formatDistanceToNow } from "date-fns";

async function getIncidents(searchParams: Promise<Record<string, string | string[] | undefined>>) {
  const params = await searchParams;
  const status = typeof params.status === "string" ? params.status : undefined;
  const severity = typeof params.severity === "string" ? params.severity : undefined;
  const q = typeof params.q === "string" ? params.q : "";
  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (severity) where.severity = severity;
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }
  return prisma.incident.findMany({
    where,
    include: {
      createdBy: { select: { name: true } },
      sic: { select: { name: true } },
      slaRecords: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

function severityVariant(s: string): "p0" | "p1" | "destructive" | "secondary" {
  if (s === "P0") return "p0";
  if (s === "P1") return "p1";
  return "secondary";
}

export default async function IncidentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const incidents = await getIncidents(searchParams);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Incidents</h1>
        <Link href="/incidents/new">
          <Button>New Incident</Button>
        </Link>
      </div>
      <IncidentListFilters />
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>SIC</TableHead>
              <TableHead>Started</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {incidents.map((inc) => (
              <TableRow key={inc.id}>
                <TableCell>
                  <Link href={`/incidents/${inc.id}`} className="font-medium hover:underline">
                    {inc.title}
                  </Link>
                  <div className="text-xs text-muted-foreground truncate max-w-md">{inc.id}</div>
                </TableCell>
                <TableCell>
                  <Badge variant={severityVariant(inc.severity)}>{inc.severity}</Badge>
                </TableCell>
                <TableCell>{inc.status}</TableCell>
                <TableCell>{inc.sic?.name ?? "—"}</TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {formatDistanceToNow(inc.startTime, { addSuffix: true })}
                </TableCell>
                <TableCell>
                  <Link href={`/incidents/${inc.id}`}>
                    <Button variant="ghost" size="sm">View</Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {incidents.length === 0 && (
        <p className="text-center text-muted-foreground py-8">No incidents match your filters.</p>
      )}
    </div>
  );
}
