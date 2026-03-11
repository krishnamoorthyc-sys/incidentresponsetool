import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { NewIncidentForm } from "@/components/incidents/NewIncidentForm";

export default async function NewIncidentPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  const [systems, customers] = await Promise.all([
    prisma.systemComponent.findMany({ orderBy: { name: "asc" } }),
    prisma.customerAccount.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Create incident</h1>
      <NewIncidentForm systems={systems} customers={customers} userId={user.id} />
    </div>
  );
}
