"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

interface DashboardChartsProps {
  data?: {
    bySeverity: { severity: string; count: number }[];
    bySystem: { name: string; count: number }[];
  };
  fallback?: boolean;
}

const SEVERITY_COLORS: Record<string, string> = {
  P0: "#dc2626",
  P1: "#ea580c",
  S2: "#f59e0b",
  S3: "#eab308",
  S4: "#22c55e",
};

export function DashboardCharts({ data, fallback }: DashboardChartsProps) {
  if (fallback || !data) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border bg-card p-4 h-64 flex items-center justify-center text-muted-foreground">
          No chart data
        </div>
        <div className="rounded-lg border bg-card p-4 h-64 flex items-center justify-center text-muted-foreground">
          No chart data
        </div>
      </div>
    );
  }

  const severityData = data.bySeverity.length ? data.bySeverity : [{ severity: "None", count: 0 }];
  const systemData = data.bySystem.length ? data.bySystem : [{ name: "None", count: 0 }];

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-lg border bg-card p-4">
        <h3 className="font-medium mb-4">Incidents by severity (last 30 days)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={severityData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="severity" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="rounded-lg border bg-card p-4">
        <h3 className="font-medium mb-4">Incidents by system (last 30 days)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={systemData}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {systemData.map((_, i) => (
                  <Cell key={i} fill={["#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6"][i % 4]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
