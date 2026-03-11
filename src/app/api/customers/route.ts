import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const customers = await prisma.customerAccount.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json(customers);
}
