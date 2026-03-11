"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface Checklist {
  id: string;
  fixDeployed: boolean;
  technicalMetricsGreen: boolean;
  endUserVerification: boolean;
  rollbackPlanLogged: boolean;
  stability15Min: boolean;
  completedAt: Date | null;
} | null;

const ITEMS = [
  { key: "fixDeployed", label: "Fix deployed" },
  { key: "technicalMetricsGreen", label: "Technical metrics green" },
  { key: "endUserVerification", label: "End-user verification completed" },
  { key: "rollbackPlanLogged", label: "Rollback plan logged (if applicable)" },
  { key: "stability15Min", label: "Stability observed for 15 minutes" },
] as const;

export function VerificationChecklistView({
  incidentId,
  checklist: initial,
  canResolve,
}: {
  incidentId: string;
  checklist: Checklist;
  canResolve: boolean;
}) {
  const [checklist, setChecklist] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [resolving, setResolving] = useState(false);

  async function toggle(key: string, value: boolean) {
    setLoading(true);
    try {
      const res = await fetch(`/api/incidents/${incidentId}/verification`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: value }),
      });
      if (res.ok) setChecklist(await res.json());
    } finally {
      setLoading(false);
    }
  }

  async function resolve() {
    setResolving(true);
    try {
      const res = await fetch(`/api/incidents/${incidentId}/resolve`, { method: "POST" });
      if (res.ok) window.location.reload();
    } finally {
      setResolving(false);
    }
  }

  const allRequired =
    checklist?.fixDeployed &&
    checklist?.technicalMetricsGreen &&
    checklist?.endUserVerification &&
    checklist?.stability15Min;
  const canMarkResolved = canResolve && allRequired;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resolution verification</CardTitle>
        <p className="text-sm text-muted-foreground">
          Complete all items before marking incident resolved. Fix must remain stable for 15 minutes.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {ITEMS.map(({ key, label }) => (
          <div key={key} className="flex items-center space-x-2">
            <Checkbox
              id={key}
              checked={(checklist as Record<string, boolean>)?.[key] ?? false}
              onCheckedChange={(v) => toggle(key, v === true)}
              disabled={loading}
            />
            <Label htmlFor={key} className="text-sm font-normal cursor-pointer">{label}</Label>
          </div>
        ))}
        {canMarkResolved && (
          <Button onClick={resolve} disabled={resolving}>
            Mark incident resolved
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
