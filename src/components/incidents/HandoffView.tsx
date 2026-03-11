"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Handoff {
  id: string;
  handoffType: string;
  fromUser: { name: string };
  toUser: { name: string };
  confirmedRootCause: string | null;
  activeMitigation: string | null;
  nextUpdateTime: Date | null;
  acknowledgedAt: Date | null;
  createdAt: Date;
}

export function HandoffView({
  incidentId,
  handoffs: initialHandoffs,
}: {
  incidentId: string;
  handoffs: Handoff[];
}) {
  const [handoffs, setHandoffs] = useState(initialHandoffs);
  const [users, setUsers] = useState<{ id: string; name: string }[]>([]);
  const [toUserId, setToUserId] = useState("");
  const [handoffType, setHandoffType] = useState("SIC");
  const [confirmedRootCause, setConfirmedRootCause] = useState("");
  const [activeMitigation, setActiveMitigation] = useState("");
  const [nextUpdateTime, setNextUpdateTime] = useState("");
  const [systemStability, setSystemStability] = useState("");
  const [riskyChanges, setRiskyChanges] = useState("");
  const [outstandingQuestions, setOutstandingQuestions] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/users")
      .then((r) => r.json())
      .then(setUsers)
      .catch(() => {});
  }, []);

  async function submitHandoff() {
    if (!toUserId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/incidents/${incidentId}/handoff`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toUserId,
          handoffType,
          confirmedRootCause: confirmedRootCause || undefined,
          activeMitigation: activeMitigation || undefined,
          nextUpdateTime: nextUpdateTime || undefined,
          systemStability: systemStability || undefined,
          riskyChangesRollbacks: riskyChanges || undefined,
          outstandingQuestions: outstandingQuestions || undefined,
        }),
      });
      if (res.ok) {
        const newH = await res.json();
        setHandoffs((prev) => [newH, ...prev]);
        setConfirmedRootCause("");
        setActiveMitigation("");
        setNextUpdateTime("");
        setSystemStability("");
        setRiskyChanges("");
        setOutstandingQuestions("");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Handoffs</CardTitle>
        <p className="text-sm text-muted-foreground">
          Shift handoff: capture root cause, mitigation, next update time. Incoming owner must acknowledge.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Hand off to</Label>
            <Select value={toUserId} onValueChange={setToUserId}>
              <SelectTrigger>
                <SelectValue placeholder="Select user" />
              </SelectTrigger>
              <SelectContent>
                {users.map((u) => (
                  <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Type</Label>
            <Select value={handoffType} onValueChange={setHandoffType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="SIC">SIC</SelectItem>
                <SelectItem value="OCE">OCE</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label>Confirmed root cause</Label>
          <Textarea value={confirmedRootCause} onChange={(e) => setConfirmedRootCause(e.target.value)} placeholder="Root cause summary" />
        </div>
        <div className="space-y-2">
          <Label>Active mitigation</Label>
          <Textarea value={activeMitigation} onChange={(e) => setActiveMitigation(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Next update time</Label>
          <Input type="datetime-local" value={nextUpdateTime} onChange={(e) => setNextUpdateTime(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>System stability</Label>
          <Textarea value={systemStability} onChange={(e) => setSystemStability(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Risky changes / rollbacks</Label>
          <Textarea value={riskyChanges} onChange={(e) => setRiskyChanges(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Outstanding technical questions</Label>
          <Textarea value={outstandingQuestions} onChange={(e) => setOutstandingQuestions(e.target.value)} />
        </div>
        <Button onClick={submitHandoff} disabled={loading || !toUserId}>
          Create handoff
        </Button>
        <ul className="space-y-2 mt-4 border-t pt-4">
          {handoffs.map((h) => (
            <li key={h.id} className="border rounded p-3 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>{h.fromUser.name} → {h.toUser.name} ({h.handoffType})</span>
                <span>{format(new Date(h.createdAt), "PPp")}</span>
              </div>
              {h.confirmedRootCause && <p className="mt-1"><strong>Root cause:</strong> {h.confirmedRootCause}</p>}
              {h.acknowledgedAt && <p className="text-xs text-muted-foreground mt-1">Acknowledged {format(new Date(h.acknowledgedAt), "PPp")}</p>}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
