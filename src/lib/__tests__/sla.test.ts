import { getResponseDueAt, getResolutionDueAt, isSLAAtRisk, isSLABreached } from "../sla";

describe("SLA", () => {
  const from = new Date("2025-01-01T12:00:00Z");

  it("P0 response due in 15 min", () => {
    const due = getResponseDueAt("P0", from);
    expect(due.getTime() - from.getTime()).toBe(15 * 60 * 1000);
  });

  it("P0 resolution due in 4 hours", () => {
    const due = getResolutionDueAt("P0", from);
    expect(due.getTime() - from.getTime()).toBe(4 * 60 * 60 * 1000);
  });

  it("isSLABreached when past due", () => {
    const due = new Date(Date.now() - 60000);
    expect(isSLABreached(due)).toBe(true);
  });

  it("isSLAAtRisk when within 15 min", () => {
    const due = new Date(Date.now() + 10 * 60 * 1000);
    expect(isSLAAtRisk(due)).toBe(true);
  });
});
