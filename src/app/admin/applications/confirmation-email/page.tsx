import Link from "next/link";
import AdminShell from "@/components/admin-shell";
import { requireAdmin } from "@/lib/admin-auth";
import { getEditableApplicationEmailMessage } from "@/lib/application-email-template";
import { getApplicationEmailTemplate } from "@/lib/application-email";
import ConfirmationEmailForm from "./ConfirmationEmailForm";

export const metadata = { title: "Confirmation Email | MarketElla Admin" };

export default async function ConfirmationEmailPage() {
  await requireAdmin();
  const template = await getApplicationEmailTemplate().catch((error: unknown) => {
    console.error("Unable to open application email editor", error);
    return null;
  });
  const emailConfigured = Boolean(process.env.RESEND_API_KEY && process.env.APPLICATION_FROM_EMAIL);

  return (
    <AdminShell title="Confirmation email">
      <div className="admin-toolbar">
        <p>Edit the message sent to vendors after they apply. The subject, greeting, and application details are added automatically.</p>
        <Link className="button button-dark" href="/admin/applications">Back to applications</Link>
      </div>
      {!emailConfigured ? (
        <div className="admin-setup-warning">
          <p>You can save your wording now. Sending starts once the Resend API key and verified sender address are configured.</p>
        </div>
      ) : null}
      {template ? <ConfirmationEmailForm initialMessage={getEditableApplicationEmailMessage(template)} /> : (
        <p role="alert">Could not load the confirmation email. Reload this page to try again.</p>
      )}
    </AdminShell>
  );
}
