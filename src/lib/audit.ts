import { prisma } from "./prisma";

export async function logAudit(
  entityType: string,
  entityId: string,
  userId: string | null,
  action: string,
  field?: string,
  oldValue?: string,
  newValue?: string
) {
  await prisma.auditLog.create({
    data: {
      entityType,
      entityId,
      userId,
      action,
      field,
      oldValue: oldValue ?? undefined,
      newValue: newValue ?? undefined,
    },
  });
}
