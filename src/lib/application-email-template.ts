import type { ApplicationType } from "@/data/events";

export type ApplicationEmailTemplate = { subject: string } & (
  | { message: string }
  | { body: string }
);

export type ApplicationEmailDetails = {
  firstName: string;
  businessName: string;
  eventTitle: string;
  eventDate: string;
  applicationType: ApplicationType;
  referenceCode: string;
};

const genericApplicationDetails = {
  firstName: "there",
  businessName: "your business",
  eventTitle: "the event",
  eventDate: "the date",
  applicationType: "vendor",
  referenceCode: "your reference",
} satisfies Record<keyof ApplicationEmailDetails, string>;

export const applicationEmailMessageLimit = 12000;

const automaticParagraphs = [
  "Application received",
  "Hi {{firstName}},",
  "We received the {{applicationType}} application for {{businessName}}.",
  "Event: {{eventTitle}}\nDate: {{eventDate}}\nReference: {{referenceCode}}",
];

export const defaultApplicationEmailTemplate = {
  subject: "MarketElla application received · {{referenceCode}}",
  message: "Submitting an application does not automatically mean acceptance. The MarketElla team will review it and follow up.",
} satisfies ApplicationEmailTemplate;

const placeholderPattern = /\{\{([^{}\r\n]*)\}\}/g;

function isPlaceholder(key: string): key is keyof ApplicationEmailDetails {
  return Object.hasOwn(genericApplicationDetails, key);
}

function hasValidPlaceholders(text: string) {
  return [...text.matchAll(placeholderPattern)].every(([, key]) => isPlaceholder(key.trim())) &&
    !/\{\{|\}\}/.test(text.replace(placeholderPattern, ""));
}

export function validateApplicationEmailMessage(message: string) {
  if (!message.trim()) return "Enter a message.";
  if (message.length > applicationEmailMessageLimit) {
    return `Use a message of up to ${applicationEmailMessageLimit.toLocaleString("en-US")} characters.`;
  }
  return null;
}

export function parseApplicationEmailTemplate(content: unknown): ApplicationEmailTemplate | null {
  if (!content || typeof content !== "object") return null;

  const { subject, message, body } = content as Record<string, unknown>;
  if (typeof subject !== "string" || !subject.trim() || subject.length > 200 ||
    /[\r\n]/.test(subject) || !hasValidPlaceholders(subject)) {
    return null;
  }
  if (typeof message === "string" && !validateApplicationEmailMessage(message)) {
    return { subject, message };
  }
  if (typeof body === "string" && !validateApplicationEmailMessage(body) && hasValidPlaceholders(body)) {
    return { subject, body };
  }
  return null;
}

function fillPlaceholders(text: string, values: Record<keyof ApplicationEmailDetails, string>) {
  return text.replace(placeholderPattern, (placeholder, rawKey: string) => {
    const key = rawKey.trim();
    return isPlaceholder(key) ? values[key] : placeholder;
  });
}

export function getEditableApplicationEmailMessage(template: ApplicationEmailTemplate) {
  if ("message" in template) return template.message;

  // Older templates included the full email. Extract their wording for the message field.
  const message = template.body.replace(/\r\n?/g, "\n")
    .split(/\n[ \t]*\n/)
    .filter((paragraph) => !automaticParagraphs.includes(
      paragraph.trim().replace(placeholderPattern, (_, key: string) => `{{${key.trim()}}}`),
    ))
    .join("\n\n");

  return fillPlaceholders(message, genericApplicationDetails).trim() || defaultApplicationEmailTemplate.message;
}

export function renderApplicationEmailTemplate(
  template: ApplicationEmailTemplate,
  details: ApplicationEmailDetails,
) {
  const values = {
    ...details,
    applicationType: details.applicationType === "food" ? "food vendor" : "general vendor",
  };
  return {
    subject: fillPlaceholders(template.subject, values).replace(/[\r\n]+/g, " ").trim(),
    body: "message" in template
      ? `${fillPlaceholders(automaticParagraphs.join("\n\n"), values)}\n\n${template.message}`
      : fillPlaceholders(template.body, values),
  };
}
