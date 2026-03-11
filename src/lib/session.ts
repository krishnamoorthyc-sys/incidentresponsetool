import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
import { prisma } from "./prisma";

const COOKIE_NAME = "ir_session";
const SECRET = process.env.SESSION_SECRET || "dev-secret-change-in-production";

function sign(value: string): string {
  return createHmac("sha256", SECRET).update(value).digest("hex");
}

export function createSessionCookie(userId: string): string {
  const signature = sign(userId);
  const value = Buffer.from(`${userId}.${signature}`).toString("base64");
  return value;
}

export function verifySessionCookie(value: string): string | null {
  try {
    const decoded = Buffer.from(value, "base64").toString("utf-8");
    const [userId, sig] = decoded.split(".");
    if (!userId || !sig) return null;
    const expected = sign(userId);
    if (expected.length !== sig.length || !timingSafeEqual(Buffer.from(expected), Buffer.from(sig)))
      return null;
    return userId;
  } catch {
    return null;
  }
}

export async function getSession() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE_NAME)?.value;
  if (!raw) return null;
  const userId = verifySessionCookie(raw);
  if (!userId) return null;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { role: true },
  });
  return user;
}

export function getSessionCookieName() {
  return COOKIE_NAME;
}
