import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import type { RoleName } from "./constants";

const SALT_ROUNDS = 10;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function getUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: { role: true },
  });
}

export async function createUser(
  email: string,
  password: string,
  name: string,
  roleName: RoleName
) {
  const role = await prisma.role.findFirst({ where: { name: roleName } });
  if (!role) throw new Error("Role not found");
  const passwordHash = await hashPassword(password);
  return prisma.user.create({
    data: { email: email.toLowerCase(), passwordHash, name, roleId: role.id },
    include: { role: true },
  });
}

export function hasRole(user: { role: { name: string } } | null, allowed: string[]): boolean {
  if (!user) return false;
  return allowed.includes(user.role.name);
}

export function canDeclareP0P1(user: { role: { name: string } } | null): boolean {
  return hasRole(user, ["Admin", "SIC"]);
}

export function canResolveIncident(user: { role: { name: string } } | null): boolean {
  return hasRole(user, ["Admin", "SIC", "OCE"]);
}

export function canManageTemplates(user: { role: { name: string } } | null): boolean {
  return hasRole(user, ["Admin", "Comms Lead"]);
}

export function canLeadPIR(user: { role: { name: string } } | null): boolean {
  return hasRole(user, ["Admin", "Comms Lead"]);
}
