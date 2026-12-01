import type { ApplicationType } from "@/data/events";

export type ApplicationEmailTemplate = {
  subject: string;
  body: string;
};

export type ApplicationEmailDetails = {
  firstName: string;
  businessName: string;
  eventTitle: string;
  eventDate: string;
  applicationType: ApplicationType;
  referenceCode: string;
};

export const applicationEmailPlaceholders = {
  firstName: "Applicant’s first name",
  businessName: "Business name",
  eventTitle: "Event name",
  eventDate: "Event date",
  applicationType: "General vendor or food vendor",
  referenceCode: "Application reference number",
} satisfies Record<keyof ApplicationEmailDetails, string>;

export const applicationEmailLimits = { subject: 200, body: 12000 };

export const defaultApplicationEmailTemplate: ApplicationEmailTemplate = {
  subject: "MarketElla application received · {{referenceCode}}",
  body: [
    "Application received",
    "Hi {{firstName}},",
    "We received the {{applicationType}} application for {{businessName}}.",
    "Event: {{eventTitle}}\nDate: {{eventDate}}\nReference: {{referenceCode}}",
    "Submitting an application does not automatically mean acceptance. The MarketElla team will review it and follow up.",
  ].join("\n\n"),
};

const placeholderPattern = /\{\{([^{}\r\n]*)\}\}/g;

function isPlaceholder(key: string): key is keyof ApplicationEmailDetails {
  return Object.hasOwn(applicationEmailPlaceholders, key);
}

export function validateApplicationEmailTemplate({ subject, body }: ApplicationEmailTemplate) {
  if (!subject.trim() || !body.trim()) return "Enter a subject and a message.";
  if (/[\r\n]/.test(subject) || subject.length > applicationEmailLimits.subject) {
    return `Use a single-line subject of up to ${applicationEmailLimits.subject} characters.`;
  }
  if (body.length > applicationEmailLimits.body) {
    return `Use a message of up to ${applicationEmailLimits.body.toLocaleString("en-US")} characters.`;
  }

  for (const field of [subject, body]) {
    for (const [placeholder, key] of field.matchAll(placeholderPattern)) {
      if (!isPlaceholder(key.trim())) return `Replace ${placeholder} with a placeholder from the list.`;
    }
    if (/\{\{|\}\}/.test(field.replace(placeholderPattern, ""))) {
      return "Use two opening and two closing braces around each placeholder.";
    }
  }

  return null;
}

export function renderApplicationEmailTemplate(
  template: ApplicationEmailTemplate,
  details: ApplicationEmailDetails,
): ApplicationEmailTemplate {
  const values = {
    ...details,
    applicationType: details.applicationType === "food" ? "food vendor" : "general vendor",
  };
  const fill = (text: string) => text.replace(placeholderPattern, (placeholder, rawKey: string) => {
    const key = rawKey.trim();
    return isPlaceholder(key) ? values[key] : placeholder;
  });

  return {
    subject: fill(template.subject).replace(/[\r\n]+/g, " ").trim(),
    body: fill(template.body),
  };
}
