import { substituteTemplate } from "../templates";

describe("substituteTemplate", () => {
  it("replaces variables", () => {
    const out = substituteTemplate("Hello {{incidentId}}", { incidentId: "INC-1" });
    expect(out).toBe("Hello INC-1");
  });

  it("replaces multiple", () => {
    const out = substituteTemplate("{{severity}} - {{incidentTitle}}", {
      severity: "P1",
      incidentTitle: "Outage",
    });
    expect(out).toBe("P1 - Outage");
  });

  it("leaves unknown as empty", () => {
    const out = substituteTemplate("{{foo}}", {});
    expect(out).toBe("");
  });
});
