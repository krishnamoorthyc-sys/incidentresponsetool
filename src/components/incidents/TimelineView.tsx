"use client";

import { useState } from "react";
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
import { TIMELINE_EVENT_TYPES } from "@/lib/constants";

interface Entry {
  id: string;
  eventType: string;
  content: string | null;
  createdAt: Date;
  author?: { name: string } | null;
}

export function TimelineView({
  incidentId,
  initialEntries,
}: {
  incidentId: string;
  initialEntries: Entry[];
}) {
  const [entries, setEntries] = useState(initialEntries);
  const [eventType, setEventType] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  async function addEntry() {
    if (!eventType.trim() || !content.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/incidents/${incidentId}/timeline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventType, content }),
      });
      if (!res.ok) throw new Error("Failed to add");
      const newEntry = await res.json();
      setEntries((prev) => [...prev, { ...newEntry, author: { name: "You" } }]);
      setContent("");
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Timeline</CardTitle>
        <div className="flex gap-2 items-end">
          <Select value={eventType} onValueChange={setEventType}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Event type" />
            </SelectTrigger>
            <SelectContent>
              {TIMELINE_EVENT_TYPES.map((t) => (
                <SelectItem key={t} value={t}>{t.replace(/_/g, " ")}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Textarea
            placeholder="Content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-64 min-h-[60px]"
          />
          <Button onClick={addEntry} disabled={loading || !eventType || !content.trim()}>
            Add
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {entries.map((e) => (
            <li key={e.id} className="border-l-2 border-muted pl-4 py-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{e.eventType.replace(/_/g, " ")}</span>
                <span>{format(new Date(e.createdAt), "PPp")}</span>
                {e.author?.name && <span>— {e.author.name}</span>}
              </div>
              {e.content && <p className="mt-1 text-sm">{e.content}</p>}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
