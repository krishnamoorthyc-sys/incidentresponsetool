"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SEVERITIES } from "@/lib/constants";

interface System {
  id: string;
  name: string;
}

interface Customer {
  id: string;
  name: string;
}

export function NewIncidentForm({
  systems,
  customers,
  userId,
}: {
  systems: System[];
  customers: Customer[];
  userId: string;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("S3");
  const [priority, setPriority] = useState("Medium");
  const [multiCustomerImpact, setMultiCustomerImpact] = useState(false);
  const [customerIds, setCustomerIds] = useState<string[]>([]);
  const [systemIds, setSystemIds] = useState<string[]>([]);
  const [impactSummary, setImpactSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
          severity: multiCustomerImpact && severity === "P1" ? "P0" : severity,
          priority,
          multiCustomerImpact,
          startTime: new Date().toISOString(),
          customerIds: customerIds.length ? customerIds : undefined,
          systemIds: systemIds.length ? systemIds : undefined,
          impactSummary: impactSummary.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to create");
        return;
      }
      const inc = await res.json();
      router.push(`/incidents/${inc.id}`);
      router.refresh();
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  const effectiveSeverity = multiCustomerImpact && severity === "P1" ? "P0" : severity;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Incident details</CardTitle>
        <p className="text-sm text-muted-foreground">
          Multi-customer impact + P1 is auto-upgraded to P0.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Brief title" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What happened?" className="min-h-[100px]" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Severity</Label>
              <Select value={severity} onValueChange={setSeverity}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEVERITIES.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Critical">Critical</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="multi" checked={multiCustomerImpact} onCheckedChange={(v) => setMultiCustomerImpact(v === true)} />
            <Label htmlFor="multi" className="font-normal">Multiple customers affected (auto P0 if P1)</Label>
          </div>
          {effectiveSeverity !== severity && (
            <p className="text-sm text-amber-600">Severity will be set to P0 (multi-customer).</p>
          )}
          <div className="space-y-2">
            <Label>Impacted customers</Label>
            <Select
              value={customerIds[0] ?? ""}
              onValueChange={(v) => setCustomerIds(v ? [v] : [])}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Impacted systems</Label>
            <Select
              value={systemIds[0] ?? ""}
              onValueChange={(v) => setSystemIds(v ? [v] : [])}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                {systems.map((s) => (
                  <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="impact">Impact summary</Label>
            <Input id="impact" value={impactSummary} onChange={(e) => setImpactSummary(e.target.value)} placeholder="Short impact description" />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={loading}>Create incident</Button>
        </form>
      </CardContent>
    </Card>
  );
}
