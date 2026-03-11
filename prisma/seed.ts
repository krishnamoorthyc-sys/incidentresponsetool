import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { addHours, subHours, subDays } from "date-fns";

const prisma = new PrismaClient();
const SALT = 10;

async function main() {
  await prisma.auditLog.deleteMany();
  await prisma.correctiveAction.deleteMany();
  await prisma.pIR.deleteMany();
  await prisma.handoff.deleteMany();
  await prisma.verificationChecklist.deleteMany();
  await prisma.communication.deleteMany();
  await prisma.timelineEntry.deleteMany();
  await prisma.sLARecord.deleteMany();
  await prisma.incidentAssignment.deleteMany();
  await prisma.incidentImpact.deleteMany();
  await prisma.incident.deleteMany();
  await prisma.communicationTemplate.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();
  await prisma.systemComponent.deleteMany();
  await prisma.customerAccount.deleteMany();

  const roles = await Promise.all(
    ["Admin", "SIC", "OCE", "Comms Lead", "Stakeholder", "Product Manager", "Support Agent"].map(
      (name) => prisma.role.create({ data: { name } })
    )
  );
  const roleMap = Object.fromEntries(roles.map((r) => [r.name, r.id]));

  const hash = await bcrypt.hash("password123", SALT);
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: "admin@example.com",
        passwordHash: hash,
        name: "Admin User",
        roleId: roleMap["Admin"],
      },
      include: { role: true },
    }),
    prisma.user.create({
      data: {
        email: "sic@example.com",
        passwordHash: hash,
        name: "Jane SIC",
        roleId: roleMap["SIC"],
      },
      include: { role: true },
    }),
    prisma.user.create({
      data: {
        email: "oce@example.com",
        passwordHash: hash,
        name: "Bob OCE",
        roleId: roleMap["OCE"],
      },
      include: { role: true },
    }),
    prisma.user.create({
      data: {
        email: "comms@example.com",
        passwordHash: hash,
        name: "Carol Comms",
        roleId: roleMap["Comms Lead"],
      },
      include: { role: true },
    }),
    prisma.user.create({
      data: {
        email: "stakeholder@example.com",
        passwordHash: hash,
        name: "Dave Stakeholder",
        roleId: roleMap["Stakeholder"],
      },
      include: { role: true },
    }),
    prisma.user.create({
      data: {
        email: "pm@example.com",
        passwordHash: hash,
        name: "Eve PM",
        roleId: roleMap["Product Manager"],
      },
      include: { role: true },
    }),
    prisma.user.create({
      data: {
        email: "agent@example.com",
        passwordHash: hash,
        name: "Frank Agent",
        roleId: roleMap["Support Agent"],
      },
      include: { role: true },
    }),
  ]);
  const userByRole = Object.fromEntries(users.map((u) => [u.role.name, u]));

  const systems = await Promise.all([
    prisma.systemComponent.create({ data: { name: "API Gateway", description: "North-south traffic" } }),
    prisma.systemComponent.create({ data: { name: "Auth Service", description: "SSO and tokens" } }),
    prisma.systemComponent.create({ data: { name: "Billing Engine", description: "Invoicing" } }),
    prisma.systemComponent.create({ data: { name: "CDN", description: "Static assets" } }),
  ]);
  const customers = await Promise.all([
    prisma.customerAccount.create({ data: { name: "Acme Corp", tier: "enterprise" } }),
    prisma.customerAccount.create({ data: { name: "Beta Inc", tier: "standard" } }),
    prisma.customerAccount.create({ data: { name: "Gamma LLC", tier: "enterprise" } }),
  ]);

  const now = new Date();
  const templateVars = ["incidentTitle", "incidentId", "severity", "impactSummary", "currentStatus", "nextUpdateTime", "startTime", "resolutionTime", "rootCauseSummary"];

  await prisma.communicationTemplate.createMany({
    data: [
      {
        name: "Initial Customer Notification",
        type: "customer_initial",
        subject: "Incident Notification: {{incidentId}} - {{incidentTitle}}",
        body: `We are currently investigating an issue that may be affecting your service.

**Incident ID:** {{incidentId}}
**Severity:** {{severity}}
**Impact:** {{impactSummary}}
**Started:** {{startTime}}

Our team has been notified and is working to resolve this. We will provide an update within 60 minutes.

Current status: {{currentStatus}}`,
        variables: templateVars,
      },
      {
        name: "Customer Status Update",
        type: "customer_status",
        subject: "Incident Update: {{incidentId}}",
        body: `**Incident:** {{incidentId}} - {{incidentTitle}}
**Severity:** {{severity}}

**Current status:** {{currentStatus}}
**Impact summary:** {{impactSummary}}

Next update: {{nextUpdateTime}}`,
        variables: templateVars,
      },
      {
        name: "Resolution Notification",
        type: "resolution",
        subject: "Resolved: {{incidentId}} - {{incidentTitle}}",
        body: `The incident has been resolved.

**Incident ID:** {{incidentId}}
**Resolved at:** {{resolutionTime}}

**Summary:** {{impactSummary}}
**Root cause:** {{rootCauseSummary}}

We will share a full post-incident report (RCA) within 3 business days.`,
        variables: templateVars,
      },
      {
        name: "RCA Delivery",
        type: "rca_delivery",
        subject: "Post-Incident Report: {{incidentId}}",
        body: `**Incident:** {{incidentId}} - {{incidentTitle}}
**Severity:** {{severity}}
**Start:** {{startTime}}
**Resolution:** {{resolutionTime}}

**Root cause:** {{rootCauseSummary}}

**Impact:** {{impactSummary}}

**Corrective actions** have been documented and will be tracked to completion.`,
        variables: templateVars,
      },
      {
        name: "Internal War Room Update",
        type: "internal_update",
        subject: "",
        body: `[Internal] {{incidentId}} - {{currentStatus}}\nImpact: {{impactSummary}}\nNext update: {{nextUpdateTime}}`,
        variables: templateVars,
      },
    ],
  });

  const templates = await prisma.communicationTemplate.findMany();
  const tInitial = templates.find((t) => t.type === "customer_initial")!;
  const tStatus = templates.find((t) => t.type === "customer_status")!;
  const tResolution = templates.find((t) => t.type === "resolution")!;

  const start1 = subHours(now, 6);
  const declared1 = subHours(now, 5);
  const inc1 = await prisma.incident.create({
    data: {
      title: "API Gateway timeouts affecting checkout",
      description: "Customers report 504s on checkout. Error rate spike on api-gateway.",
      severity: "P1",
      priority: "Critical",
      status: "Investigating",
      multiCustomerImpact: false,
      startTime: start1,
      declaredTime: declared1,
      createdById: userByRole["Support Agent"].id,
      sicId: userByRole["SIC"].id,
    },
  });
  await prisma.incidentImpact.createMany({
    data: [{ incidentId: inc1.id, customerId: customers[0].id, systemId: systems[0].id, impactSummary: "Checkout unavailable for Acme Corp" }],
  });
  await prisma.incidentAssignment.createMany({
    data: [
      { incidentId: inc1.id, userId: userByRole["SIC"].id, role: "SIC" },
      { incidentId: inc1.id, userId: userByRole["OCE"].id, role: "OCE" },
    ],
  });
  await prisma.sLARecord.create({
    data: {
      incidentId: inc1.id,
      severity: inc1.severity,
      responseDueAt: new Date(declared1.getTime() + 15 * 60 * 1000),
      resolutionDueAt: new Date(declared1.getTime() + 4 * 60 * 60 * 1000),
      respondedAt: declared1,
    },
  });
  await prisma.timelineEntry.createMany({
    data: [
      { incidentId: inc1.id, authorId: userByRole["SIC"].id, eventType: "declaration", content: "P1 declared; API gateway timeouts." },
      { incidentId: inc1.id, authorId: userByRole["SIC"].id, eventType: "war_room_opened", content: "#inc1-swarm opened." },
      { incidentId: inc1.id, authorId: userByRole["OCE"].id, eventType: "root_cause_update", content: "Upstream dependency latency; investigating." },
    ],
  });
  await prisma.communication.create({
    data: {
      incidentId: inc1.id,
      type: "customer_initial",
      channel: "email",
      body: `Incident ${inc1.id} - We are investigating API gateway timeouts. Impact: checkout. Update in 60 min.`,
      sentAt: declared1,
      templateId: tInitial.id,
      createdById: userByRole["Comms Lead"].id,
    },
  });

  const start2 = subHours(now, 2);
  const inc2 = await prisma.incident.create({
    data: {
      title: "Auth service outage - multiple customers",
      description: "SSO and token validation failing across regions.",
      severity: "P0",
      priority: "Critical",
      status: "Mitigating",
      multiCustomerImpact: true,
      startTime: start2,
      declaredTime: start2,
      createdById: userByRole["SIC"].id,
      sicId: userByRole["SIC"].id,
    },
  });
  await prisma.incidentImpact.createMany({
    data: [
      { incidentId: inc2.id, customerId: customers[0].id, systemId: systems[1].id, impactSummary: "Login failures" },
      { incidentId: inc2.id, customerId: customers[2].id, systemId: systems[1].id, impactSummary: "Login failures" },
    ],
  });
  await prisma.sLARecord.create({
    data: {
      incidentId: inc2.id,
      severity: "P0",
      responseDueAt: new Date(start2.getTime() + 15 * 60 * 1000),
      resolutionDueAt: new Date(start2.getTime() + 4 * 60 * 60 * 1000),
      respondedAt: start2,
    },
  });
  await prisma.timelineEntry.createMany({
    data: [
      { incidentId: inc2.id, authorId: userByRole["SIC"].id, eventType: "declaration", content: "P0 - multi-customer auth outage." },
      { incidentId: inc2.id, authorId: userByRole["SIC"].id, eventType: "paging_triggered", content: "OCE paged." },
      { incidentId: inc2.id, authorId: userByRole["SIC"].id, eventType: "war_room_opened", content: "#inc2-swarm." },
      { incidentId: inc2.id, authorId: userByRole["OCE"].id, eventType: "mitigation_update", content: "Rolling back auth config; monitoring." },
    ],
  });

  const resolvedAt = subDays(now, 3);
  const inc3 = await prisma.incident.create({
    data: {
      title: "Billing API errors",
      description: "Invoicing API returning 500s for a subset of tenants.",
      severity: "S2",
      priority: "High",
      status: "Resolved",
      multiCustomerImpact: false,
      startTime: subDays(now, 4),
      declaredTime: subDays(now, 4),
      resolvedTime: resolvedAt,
      createdById: userByRole["Support Agent"].id,
      sicId: userByRole["SIC"].id,
      resolvedById: userByRole["OCE"].id,
    },
  });
  await prisma.incidentImpact.createMany({
    data: [{ incidentId: inc3.id, customerId: customers[1].id, systemId: systems[2].id, impactSummary: "Delayed invoicing" }],
  });
  await prisma.sLARecord.create({
    data: {
      incidentId: inc3.id,
      severity: "S2",
      responseDueAt: subDays(now, 4),
      resolutionDueAt: subDays(now, 3),
      respondedAt: subDays(now, 4),
      resolvedAt,
    },
  });
  await prisma.verificationChecklist.create({
    data: {
      incidentId: inc3.id,
      fixDeployed: true,
      technicalMetricsGreen: true,
      endUserVerification: true,
      rollbackPlanLogged: true,
      stability15Min: true,
      completedAt: resolvedAt,
    },
  });
  const pirDraftDue = new Date(resolvedAt.getTime() + 48 * 60 * 60 * 1000);
  const pirRcaDue = new Date(resolvedAt.getTime() + 3 * 24 * 60 * 60 * 1000);
  const pirMeetingDue = new Date(resolvedAt.getTime() + 5 * 24 * 60 * 60 * 1000);
  const pirSignOffDue = new Date(resolvedAt.getTime() + 10 * 24 * 60 * 60 * 1000);
  const pir1 = await prisma.pIR.create({
    data: {
      incidentId: inc3.id,
      incidentSummary: "Billing API 500s for Beta Inc; workaround via retry.",
      rootCause: "Database connection pool exhaustion under load.",
      contributingFactors: "Peak billing run coincided with pool size misconfiguration.",
      correctiveActions: "Increased pool size; added circuit breaker.",
      lessonsLearned: "Need load tests for billing run.",
      draftDueAt: pirDraftDue,
      rcaDueAt: pirRcaDue,
      meetingDueAt: pirMeetingDue,
      signOffDueAt: pirSignOffDue,
      status: "rca_pending",
      draftCompletedAt: pirDraftDue,
    },
  });
  await prisma.correctiveAction.createMany({
    data: [
      { pirId: pir1.id, assigneeId: userByRole["OCE"].id, description: "Increase DB pool size and add alerts", dueDate: new Date(), status: "Done", completedAt: new Date() },
      { pirId: pir1.id, assigneeId: userByRole["OCE"].id, description: "Add circuit breaker for billing API", dueDate: new Date(), status: "In Progress" },
    ],
  });
  await prisma.timelineEntry.createMany({
    data: [
      { incidentId: inc3.id, authorId: userByRole["SIC"].id, eventType: "declaration", content: "S2 declared." },
      { incidentId: inc3.id, authorId: userByRole["OCE"].id, eventType: "verification_complete", content: "Checklist complete; metrics green." },
      { incidentId: inc3.id, authorId: userByRole["SIC"].id, eventType: "resolved", content: "Incident resolved." },
      { incidentId: inc3.id, authorId: userByRole["SIC"].id, eventType: "pir_created", content: "PIR draft created." },
    ],
  });
  await prisma.communication.create({
    data: {
      incidentId: inc3.id,
      type: "resolution",
      channel: "email",
      body: `Incident resolved. Root cause: DB pool exhaustion. RCA to follow.`,
      sentAt: resolvedAt,
      templateId: tResolution.id,
      createdById: userByRole["Comms Lead"].id,
    },
  });

  const inc4 = await prisma.incident.create({
    data: {
      title: "Dashboard loading slowly",
      description: "Some users report slow dashboard load.",
      severity: "S3",
      priority: "Medium",
      status: "Assessing",
      multiCustomerImpact: false,
      startTime: subHours(now, 1),
      createdById: userByRole["Support Agent"].id,
    },
  });
  await prisma.incidentImpact.create({
    data: { incidentId: inc4.id, systemId: systems[3].id, impactSummary: "Slower dashboard load" },
  });

  console.log("Seed complete: roles, users, templates, systems, customers, 4 incidents (P0, P1, S2 resolved, S3).");
  console.log("Login with any user: email e.g. admin@example.com, sic@example.com, oce@example.com; password: password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
