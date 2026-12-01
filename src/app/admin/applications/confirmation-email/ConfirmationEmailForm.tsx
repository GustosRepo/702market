"use client";

import { useActionState, useState } from "react";
import {
  applicationEmailLimits,
  applicationEmailPlaceholders,
  renderApplicationEmailTemplate,
  type ApplicationEmailDetails,
  type ApplicationEmailTemplate,
} from "@/lib/application-email-template";
import { saveConfirmationEmail, type SaveConfirmationEmailState } from "./actions";

const sampleApplication: ApplicationEmailDetails = {
  firstName: "Taylor",
  businessName: "Desert Made",
  eventTitle: "Summer Market",
  eventDate: "2027-06-05",
  applicationType: "vendor",
  referenceCode: "MKT-SAMPLE-1234",
};
const initialState: SaveConfirmationEmailState = { status: "idle", message: "" };

export default function ConfirmationEmailForm({ template }: { template: ApplicationEmailTemplate }) {
  const [state, formAction, pending] = useActionState(saveConfirmationEmail, initialState);
  const [subject, setSubject] = useState(template.subject);
  const [body, setBody] = useState(template.body);
  const [edited, setEdited] = useState(false);
  const preview = renderApplicationEmailTemplate({ subject, body }, sampleApplication);

  return (
    <form className="admin-form confirmation-email-form" action={formAction} onChange={() => setEdited(true)} onSubmit={() => setEdited(false)}>
      <label>
        Subject
        <input name="subject" maxLength={applicationEmailLimits.subject} onChange={(event) => setSubject(event.target.value)} readOnly={pending} required value={subject} />
      </label>
      <label>
        Message
        <textarea name="body" maxLength={applicationEmailLimits.body} onChange={(event) => setBody(event.target.value)} readOnly={pending} required rows={12} value={body} />
      </label>

      <details className="mt-5">
        <summary className="cursor-pointer">Personalization placeholders</summary>
        <p className="mt-2">Copy any of these into the subject or message to insert details from each application.</p>
        <dl className="mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-[max-content_1fr]">
          {Object.entries(applicationEmailPlaceholders).map(([key, description]) => (
            <div className="contents" key={key}>
              <dt><code>{`{{${key}}}`}</code></dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
      </details>

      <details className="mt-5">
        <summary className="cursor-pointer">Preview with sample details</summary>
        <div className="confirmation-email-preview mt-2 rounded-lg bg-[var(--cream)] p-4 [overflow-wrap:anywhere]">
          <p><strong>Subject</strong> {preview.subject}</p>
          <p className="mt-3 whitespace-pre-wrap">{preview.body}</p>
        </div>
      </details>

      <button className="button button-accent submit-button" disabled={pending} type="submit">
        {pending ? "Saving…" : "Save confirmation email"}
      </button>
      {!edited && !pending && state.status !== "idle" ? (
        <p className="mt-3" role={state.status === "error" ? "alert" : "status"}>{state.message}</p>
      ) : null}
    </form>
  );
}
