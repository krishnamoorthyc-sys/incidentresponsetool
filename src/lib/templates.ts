// Replace template variables in communication body/subject

export interface TemplateVariables {
  incidentTitle?: string;
  incidentId?: string;
  severity?: string;
  impactSummary?: string;
  currentStatus?: string;
  nextUpdateTime?: string;
  startTime?: string;
  resolutionTime?: string;
  rootCauseSummary?: string;
  [key: string]: string | undefined;
}

export function substituteTemplate(
  text: string,
  vars: TemplateVariables
): string {
  return text.replace(/\{\{(\w+)\}\}/g, (_, key) => String(vars[key] ?? ""));
}
