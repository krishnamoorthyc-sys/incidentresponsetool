// Mock Slack/Email notification providers - abstraction for future real integrations

export interface NotifySlackPayload {
  channel: string;
  text: string;
  incidentId?: string;
}

export interface NotifyEmailPayload {
  to: string[];
  subject: string;
  body: string;
  incidentId?: string;
}

export interface NotificationResult {
  ok: boolean;
  channel?: string;
  error?: string;
}

const slackEnabled = process.env.NOTIFY_SLACK_ENABLED === "true";
const emailEnabled = process.env.NOTIFY_EMAIL_ENABLED === "true";

export async function notifySlack(payload: NotifySlackPayload): Promise<NotificationResult> {
  if (!slackEnabled) {
    console.log("[Mock Slack]", payload.channel, payload.text.slice(0, 80) + "...");
    return { ok: true, channel: payload.channel };
  }
  // In production: call Slack API
  console.log("[Slack]", payload);
  return { ok: true, channel: payload.channel };
}

export async function notifyEmail(payload: NotifyEmailPayload): Promise<NotificationResult> {
  if (!emailEnabled) {
    console.log("[Mock Email]", payload.to, payload.subject);
    return { ok: true };
  }
  console.log("[Email]", payload);
  return { ok: true };
}

export function getWarRoomChannel(caseId: string): string {
  return `#${caseId}-swarm`;
}
