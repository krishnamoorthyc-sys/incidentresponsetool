import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function HomePage() {
  const user = await getSession();
  if (user) redirect("/dashboard");
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-muted/30">
      <div className="text-center space-y-6">
        <h1 className="text-3xl font-bold">Incident Response Management Tool</h1>
        <p className="text-muted-foreground max-w-md">
          Manage P0/P1 incidents, SLA tracking, war room timelines, and post-incident reviews.
        </p>
        <Button asChild>
          <Link href="/login">Sign in</Link>
        </Button>
      </div>
    </div>
  );
}
