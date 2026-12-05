"use client";

import { useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { unstable_rethrow } from "next/navigation";
import { readEventVendorOptions, validateEnabledVendorOptions } from "@/lib/admin-event-vendor-options";

export default function EventForm({ action, children }: {
  action: (data: FormData) => Promise<string | void>;
  children: ReactNode;
}) {
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const inFlight = useRef(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const data = new FormData(event.currentTarget);
    try {
      validateEnabledVendorOptions(readEventVendorOptions(data),
        data.has("generalApplicationsEnabled"), data.has("foodApplicationsEnabled"));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Check the vendor options.");
      return;
    }
    inFlight.current = true;
    setMessage("");
    startTransition(async () => {
      try {
        const feedback = await action(data);
        if (feedback) setMessage(feedback);
      } catch (error) {
        unstable_rethrow(error);
        setMessage("We couldn’t confirm the save. Check All events in another tab before retrying. Your entries are still here.");
      } finally {
        inFlight.current = false;
      }
    });
  }

  return (
    <form className="admin-form" onSubmit={submit} aria-busy={pending} action={async (data) => {
      const feedback = await action(data);
      if (feedback) setMessage(feedback);
    }}>
      {children}
      {pending && <p role="status">Saving event…</p>}
      {message && <p role="alert">{message}</p>}
    </form>
  );
}
