import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, AlertCircle, Clock, FileText } from "lucide-react";
import { DashboardCharts } from "@/components/dashboard/DashboardCharts";
import { getDashboardStats } from "@/lib/dashboard";

export default async function DashboardPage() {
  const data = await getDashboardStats();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Open Incidents</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.openCount}</div>
            <Link href="/incidents">
              <Button variant="link" className="p-0 h-auto text-xs">View all</Button>
            </Link>
          </CardContent>
        </Card>
        <Card className="border-p0">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">P0</CardTitle>
            <AlertTriangle className="h-4 w-4 text-p0" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-p0">{data.p0Count}</div>
          </CardContent>
        </Card>
        <Card className="border-p1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">P1</CardTitle>
            <AlertTriangle className="h-4 w-4 text-p1" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-p1">{data.p1Count}</div>
          </CardContent>
        </Card>
        <Card className={data.slaAtRisk ? "border-amber-500" : ""}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">SLA at risk</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.slaAtRisk}</div>
          </CardContent>
        </Card>
        <Card className={data.slaBreached ? "border-destructive" : ""}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">SLA breached</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{data.slaBreached}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">PIR pending</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.pirPending}</div>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">MTTA / MTTR (last 30 days)</CardTitle>
            <CardDescription>Mean time to acknowledge / resolve (minutes)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div>
                <span className="text-2xl font-bold">{data.mtta}</span>
                <span className="text-muted-foreground ml-1">min MTTA</span>
              </div>
              <div>
                <span className="text-2xl font-bold">{data.mttr}</span>
                <span className="text-muted-foreground ml-1">min MTTR</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Quick actions</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Link href="/incidents/new">
              <Button>New Incident</Button>
            </Link>
            <Link href="/incidents">
              <Button variant="outline">View Incidents</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
      <DashboardCharts data={data} />
    </div>
  );
}
