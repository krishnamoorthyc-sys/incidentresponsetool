"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface CorrectiveAction {
  id: string;
  description: string;
  dueDate: Date;
  status: string;
  assignee: { name: string } | null;
}

interface PIR {
  id: string;
  incidentSummary: string | null;
  rootCause: string | null;
  contributingFactors: string | null;
  correctiveActions: string | null;
  lessonsLearned: string | null;
  draftDueAt: Date;
  rcaDueAt: Date;
  meetingDueAt: Date;
  signOffDueAt: Date;
  status: string;
  correctiveActionsList: CorrectiveAction[];
} | null;

export function PIRView({
  incidentId,
  pir: initialPir,
}: {
  incidentId: string;
  pir: PIR;
}) {
  const [pir, setPir] = useState(initialPir);
  const [loading, setLoading] = useState(false);
  const [incidentSummary, setIncidentSummary] = useState(pir?.incidentSummary ?? "");
  const [rootCause, setRootCause] = useState(pir?.rootCause ?? "");
  const [contributingFactors, setContributingFactors] = useState(pir?.contributingFactors ?? "");
  const [lessonsLearned, setLessonsLearned] = useState(pir?.lessonsLearned ?? "");

  async function savePIR() {
    setLoading(true);
    try {
      const res = await fetch(`/api/incidents/${incidentId}/pir`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          incidentSummary,
          rootCause,
          contributingFactors,
          lessonsLearned,
        }),
      });
      if (res.ok) setPir(await res.json());
    } finally {
      setLoading(false);
    }
  }

  if (!pir) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          PIR is created when incident is marked Resolved.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Post-Incident Review / RCA</CardTitle>
        <p className="text-sm text-muted-foreground">
          Draft 48h • RCA to customers 3 business days • Meeting 5 working days • Sign-off 10 working days
        </p>
        <div className="flex gap-2 flex-wrap text-xs">
          <Badge variant="outline">Draft due: {format(new Date(pir.draftDueAt), "PP")}</Badge>
          <Badge variant="outline">RCA due: {format(new Date(pir.rcaDueAt), "PP")}</Badge>
          <Badge variant="outline">Meeting: {format(new Date(pir.meetingDueAt), "PP")}</Badge>
          <Badge variant="outline">Sign-off: {format(new Date(pir.signOffDueAt), "PP")}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Incident summary</Label>
          <Textarea value={incidentSummary} onChange={(e) => setIncidentSummary(e.target.value)} className="min-h-[80px]" />
        </div>
        <div className="space-y-2">
          <Label>Root cause</Label>
          <Textarea value={rootCause} onChange={(e) => setRootCause(e.target.value)} className="min-h-[80px]" />
        </div>
        <div className="space-y-2">
          <Label>Contributing factors</Label>
          <Textarea value={contributingFactors} onChange={(e) => setContributingFactors(e.target.value)} className="min-h-[60px]" />
        </div>
        <div className="space-y-2">
          <Label>Lessons learned</Label>
          <Textarea value={lessonsLearned} onChange={(e) => setLessonsLearned(e.target.value)} className="min-h-[60px]" />
        </div>
        <Button onClick={savePIR} disabled={loading}>Save PIR</Button>

        <div className="border-t pt-4 mt-4">
          <h4 className="font-medium mb-2">Corrective actions</h4>
          <ul className="space-y-2">
            {pir.correctiveActionsList.map((a) => (
              <li key={a.id} className="flex items-center justify-between border rounded p-2 text-sm">
                <span>{a.description}</span>
                <div className="flex items-center gap-2">
                  {a.assignee?.name && <span className="text-muted-foreground">{a.assignee.name}</span>}
                  <Badge variant="secondary">{a.status}</Badge>
                  <span className="text-muted-foreground text-xs">{format(new Date(a.dueDate), "PP")}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
