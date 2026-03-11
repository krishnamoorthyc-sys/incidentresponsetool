"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { COMMUNICATION_TYPES } from "@/lib/constants";

interface Comm {
  id: string;
  type: string;
  channel: string;
  subject: string | null;
  body: string;
  sentAt: Date | null;
  createdAt: Date;
}

export function CommunicationsView({
  incidentId,
  initialComms,
}: {
  incidentId: string;
  initialComms: Comm[];
}) {
  const [comms, setComms] = useState(initialComms);
  const [templates, setTemplates] = useState<{ id: string; name: string; type: string }[]>([]);
  const [type, setType] = useState("internal_update");
  const [channel, setChannel] = useState("slack");
  const [body, setBody] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/templates")
      .then((r) => r.json())
      .then(setTemplates)
      .catch(() => {});
  }, []);

  async function sendComm() {
    if (!body.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/incidents/${incidentId}/communications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          channel,
          body,
          templateId: templateId || undefined,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const newComm = await res.json();
      setComms((prev) => [newComm, ...prev]);
      setBody("");
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Communications</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COMMUNICATION_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>{t.replace(/_/g, " ")}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Channel</Label>
            <Select value={channel} onValueChange={setChannel}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="slack">Slack</SelectItem>
                <SelectItem value="email">Email</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        {templates.length > 0 && (
          <div className="space-y-2">
            <Label>Template (optional)</Label>
            <Select value={templateId} onValueChange={setTemplateId}>
              <SelectTrigger>
                <SelectValue placeholder="None" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                {templates.filter((t) => t.type === type).map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="space-y-2">
          <Label>Message</Label>
          <Textarea value={body} onChange={(e) => setBody(e.target.value)} className="min-h-[120px]" placeholder="Body or use template to generate..." />
        </div>
        <Button onClick={sendComm} disabled={loading || !body.trim()}>
          Send / Log
        </Button>
        <ul className="space-y-2 mt-4 border-t pt-4">
          {comms.map((c) => (
            <li key={c.id} className="text-sm border rounded p-2">
              <div className="flex gap-2 text-muted-foreground">
                <span>{c.type}</span>
                <span>{c.channel}</span>
                {c.sentAt && <span>{format(new Date(c.sentAt), "PPp")}</span>}
              </div>
              <p className="mt-1 whitespace-pre-wrap">{c.body}</p>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
