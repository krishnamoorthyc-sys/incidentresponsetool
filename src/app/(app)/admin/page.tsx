import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TemplatesAdmin } from "@/components/admin/TemplatesAdmin";
import { UsersTable } from "@/components/admin/UsersTable";

export default async function AdminPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role.name !== "Admin") {
    return (
      <div className="p-4">
        <p className="text-destructive">Access denied. Admin only.</p>
      </div>
    );
  }
  const [templates, users] = await Promise.all([
    prisma.communicationTemplate.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({ include: { role: true }, orderBy: { name: "asc" } }),
  ]);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Admin settings</h1>
      <Tabs defaultValue="templates">
        <TabsList>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
        </TabsList>
        <TabsContent value="templates">
          <TemplatesAdmin templates={templates} />
        </TabsContent>
        <TabsContent value="users">
          <UsersTable users={users} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
