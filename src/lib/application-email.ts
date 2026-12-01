import {
  defaultApplicationEmailTemplate,
  renderApplicationEmailTemplate,
  validateApplicationEmailTemplate,
  type ApplicationEmailDetails,
  type ApplicationEmailTemplate,
} from "@/lib/application-email-template";
import { createAdminClient } from "@/lib/supabase/admin";

export const APPLICATION_EMAIL_TEMPLATE_KEY = "applications.confirmation_email";

export async function getApplicationEmailTemplate(): Promise<ApplicationEmailTemplate> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("site_content")
    .select("content")
    .eq("key", APPLICATION_EMAIL_TEMPLATE_KEY)
    .maybeSingle();

  if (error) throw new Error("Unable to load the application email template.", { cause: error });
  if (!data) return defaultApplicationEmailTemplate;

  const { subject, body } = data.content ?? {};
  if (typeof subject !== "string" || typeof body !== "string" || validateApplicationEmailTemplate({ subject, body })) {
    throw new Error("The stored application email template is invalid.");
  }

  return { subject, body };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function sendApplicationConfirmationEmail(
  confirmation: ApplicationEmailDetails & { to: string },
) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.APPLICATION_FROM_EMAIL;

  if (!apiKey || !from) {
    return { sent: false, reason: "not_configured" as const };
  }

  const template = await getApplicationEmailTemplate();
  const { subject, body } = renderApplicationEmailTemplate(template, confirmation);
  const paragraphs = escapeHtml(body.replace(/\r\n?/g, "\n"))
    .split(/\n[ \t]*\n/)
    .map((paragraph) => `<p>${paragraph.replaceAll("\n", "<br />")}</p>`)
    .join("");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [confirmation.to],
      subject,
      text: body,
      html: `<div style="font-family:Arial,sans-serif;line-height:1.5;color:#050304">${paragraphs}</div>`,
    }),
  });

  if (!response.ok) {
    throw new Error(`Confirmation email failed with status ${response.status}.`);
  }

  return { sent: true as const };
}
