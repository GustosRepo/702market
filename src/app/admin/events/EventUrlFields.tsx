"use client";

import { useState } from "react";
import { resolveEventSlug } from "@/lib/slugs";

export default function EventUrlFields({ initialTitle = "", originalSlug }: {
  initialTitle?: string;
  originalSlug?: string;
}) {
  const [title, setTitle] = useState(initialTitle);
  const [enteredSlug, setEnteredSlug] = useState(originalSlug ?? "");
  const slug = resolveEventSlug(title, enteredSlug, originalSlug);
  const linkWillChange = originalSlug && slug && slug !== originalSlug;

  return (
    <div className="form-grid two-column">
      <label>
        Title (required)
        <input name="title" required value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <div>
        <label>
          Event URL slug (optional)
          <input name="slug" value={enteredSlug} onChange={(event) => setEnteredSlug(event.target.value)}
            aria-describedby="slug-help slug-preview slug-warning" />
        </label>
        <p className="form-helper" id="slug-help">
          Leave blank to use the title. For events called “Coming Soon,” include the venue and date,
          like <code>gold-spike-2027-02-27</code>.
        </p>
        <div className="form-helper" aria-live="polite" aria-atomic="true">
          <div id="slug-preview">{slug && <>URL preview <code>/events/{encodeURIComponent(slug)}</code></>}</div>
          <div id="slug-warning">{linkWillChange && <strong>Changing this URL can break links you’ve already shared.</strong>}</div>
        </div>
      </div>
    </div>
  );
}
