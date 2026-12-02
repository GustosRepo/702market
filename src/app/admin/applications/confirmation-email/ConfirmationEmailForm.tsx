"use client";

import { useActionState, useState } from "react";
import { applicationEmailMessageLimit } from "@/lib/application-email-template";
import { saveConfirmationEmail, type SaveConfirmationEmailState } from "./actions";

const initialState: SaveConfirmationEmailState = { status: "idle", message: "" };

export default function ConfirmationEmailForm({ initialMessage }: { initialMessage: string }) {
  const [state, formAction, pending] = useActionState(saveConfirmationEmail, initialState);
  const [message, setMessage] = useState(initialMessage);
  const [edited, setEdited] = useState(false);

  return (
    <form className="admin-form confirmation-email-form" action={formAction} onChange={() => setEdited(true)} onSubmit={() => setEdited(false)}>
      <label>
        Message
        <textarea
          name="message"
          maxLength={applicationEmailMessageLimit}
          onChange={(event) => setMessage(event.target.value)}
          readOnly={pending}
          required
          rows={6}
          value={message}
        />
      </label>

      <button className="button button-accent submit-button" disabled={pending} type="submit">
        {pending ? "Saving…" : "Save confirmation email"}
      </button>
      {!edited && !pending && state.status !== "idle" ? (
        <p className="mt-3" role={state.status === "error" ? "alert" : "status"}>{state.message}</p>
      ) : null}
    </form>
  );
}
