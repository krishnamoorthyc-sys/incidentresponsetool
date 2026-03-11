# Incident Response Management Tool

Production-ready web application for managing P0/P1 incidents with SLA tracking, war room timelines, communications, resolution verification, handoffs, and post-incident reviews (PIR/RCA).

## Tech stack

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn-style UI (Radix), Recharts
- **Backend:** Next.js API routes
- **Database:** PostgreSQL with Prisma ORM
- **Auth:** Session cookie (signed), role-based access (Admin, SIC, OCE, Comms Lead, Stakeholder, Product Manager, Support Agent)
- **Notifications:** Mock Slack/Email via service abstractions

## Business rules (summary)

- **P1** = complete service outage or business-critical function down for a single customer. **P0** = same issue affects multiple customers (auto-upgrade from P1 when multi-customer impact is selected).
- **SLA:** P0/P1 → 15 min response, 4h resolution; S2 → 30 min / 24h; S3 → 1h / 3–5 business days; S4 → 24h response.
- **Lifecycle:** Reported → Assessing → Declared → Investigating → Mitigating → Monitoring → Resolved → Closed; PIR Pending → PIR Completed.
- **Resolution:** Checklist (fix deployed, metrics green, end-user verification, 15 min stability) must be complete before marking Resolved. PIR draft 48h, RCA 3 business days, meeting 5 working days, sign-off 10 working days.

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL

### 1. Install dependencies

```bash
npm install
```

### 2. Environment

Copy `.env.example` to `.env` and set your database URL:

```bash
cp .env.example .env
```

Edit `.env`:

```
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/incident_response?schema=public"
SESSION_SECRET="your-random-secret-for-cookies"
```

### 3. Database

```bash
npx prisma generate
npx prisma db push
npm run db:seed
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign in with seeded users (password for all: `password123`):

| Email                 | Role           |
|-----------------------|----------------|
| admin@example.com     | Admin          |
| sic@example.com       | SIC            |
| oce@example.com       | OCE            |
| comms@example.com     | Comms Lead     |
| stakeholder@example.com | Stakeholder  |
| pm@example.com        | Product Manager |
| agent@example.com     | Support Agent  |

## Project structure

```
src/
  app/
    (app)/              # Protected routes (auth in layout)
      dashboard/        # Dashboard with SLA/widgets and charts
      incidents/        # List, new, [id] detail
      admin/           # Templates & users (Admin only)
    api/                # API routes (auth, incidents, timeline, comms, verification, handoff, PIR, dashboard, templates, users)
    login/
  components/
    ui/                 # Button, Card, Input, Badge, Select, Tabs, Table, etc.
    incidents/          # Incident list filters, timeline, communications, verification, handoff, PIR views, SLA countdown
    dashboard/          # Dashboard charts (Recharts)
    admin/
  lib/
    prisma.ts
    auth.ts             # Password hash/verify, RBAC helpers
    session.ts          # Cookie create/verify, getSession
    constants.ts        # Severities, statuses, roles, SLA config
    sla.ts              # Response/resolution due times, PIR deadlines
    dashboard.ts        # Dashboard stats (server)
    incident-service.ts # Create incident, update status, timeline
    audit.ts
    templates.ts        # Template variable substitution
    notifications.ts   # Mock Slack/Email
prisma/
  schema.prisma
  seed.ts
```

## Key screens

- **Login** – Email/password; session cookie set on success.
- **Dashboard** – Open/P0/P1/SLA at risk/SLA breached/PIR pending counts; MTTA/MTTR; severity and system charts.
- **Incidents list** – Filters (status, severity, search); table with link to detail.
- **Incident detail** – Summary, SLA countdown, impacts; tabs: Timeline, Communications, Resolution checklist, Handoffs, PIR/RCA.
- **New incident** – Form with severity, multi-customer (auto P0), customers/systems, impact summary.
- **Admin** – Templates (read-only list), Users table (read-only).

## API (overview)

- `POST /api/auth/login` – Body: `{ email, password }`. Sets session cookie.
- `POST /api/auth/logout` – Clears session.
- `GET /api/auth/session` – Returns current user or 401.
- `GET/POST /api/incidents` – List (query: status, severity, q) / Create.
- `GET/PATCH /api/incidents/[id]` – Get/update incident.
- `GET/POST /api/incidents/[id]/timeline` – List/add timeline entries.
- `GET/PUT /api/incidents/[id]/verification` – Get/update resolution checklist.
- `POST /api/incidents/[id]/resolve` – Mark resolved (checklist must be complete).
- `GET/POST /api/incidents/[id]/communications` – List/send communications (optional template).
- `GET/POST /api/incidents/[id]/handoff` – List/create handoffs; PATCH to acknowledge.
- `GET/PATCH /api/incidents/[id]/pir` – Get/update PIR.
- `GET /api/dashboard` – Stats for dashboard (also via `getDashboardStats()` server-side).
- `GET /api/templates` – Communication templates.
- `GET /api/users` – Users (for handoff assignee, etc.).
- `GET /api/systems`, `GET /api/customers` – Reference data.

## Testing

```bash
npm test
```

Basic unit tests for SLA math and template substitution are in `src/lib/__tests__/` (add as needed).

## Seed data

- 7 roles, 7 users (all password `password123`)
- 5 communication templates (initial, status, resolution, RCA, internal)
- 4 system components, 3 customers
- 4 sample incidents: 1 P1 investigating, 1 P0 mitigating, 1 S2 resolved with PIR, 1 S3 assessing

## License

MIT
