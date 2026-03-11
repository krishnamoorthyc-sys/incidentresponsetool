"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Template {
  id: string;
  name: string;
  type: string;
  subject: string | null;
  body: string;
}

export function TemplatesAdmin({ templates }: { templates: Template[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Communication templates</CardTitle>
        <p className="text-sm text-muted-foreground">View and manage notification templates.</p>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {templates.map((t) => (
            <li key={t.id} className="border rounded p-4">
              <div className="font-medium">{t.name}</div>
              <div className="text-sm text-muted-foreground">{t.type}</div>
              {t.subject && <div className="text-sm mt-1">Subject: {t.subject}</div>}
              <pre className="mt-2 text-xs bg-muted p-2 rounded overflow-auto max-h-32">{t.body}</pre>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
