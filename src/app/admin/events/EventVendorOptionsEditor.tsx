"use client";

import { useState, type ReactNode } from "react";
import type { ApplicationType, EventVendorOption } from "@/data/events";
import { AdminConfirmButton } from "@/components/admin-confirm-action";

type EditableOption = Omit<EventVendorOption, "id"> & { id: string };

type EventVendorOptionsEditorProps = {
  applicationType: ApplicationType;
  children: ReactNode;
  initialEnabled?: boolean;
  initialOptions?: EventVendorOption[];
};

function blankOption(applicationType: ApplicationType, sortOrder: number): EditableOption {
  return {
    id: "",
    applicationType,
    name: "",
    description: "",
    price: 0,
    capacity: null,
    active: true,
    sortOrder,
  };
}

export default function EventVendorOptionsEditor({
  applicationType,
  initialEnabled = false,
  children,
  initialOptions = [],
}: EventVendorOptionsEditorProps) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [attempted, setAttempted] = useState(false);
  const [options, setOptions] = useState<EditableOption[]>(
    initialOptions.length
      ? initialOptions
      : [blankOption(applicationType, 0)],
  );

  const food = applicationType === "food";
  const category = food ? "food vendor" : "general vendor";
  const needsOption = enabled && !options.some((option) => option.active && option.name.trim());
  const firstActive = options.findIndex((option) => option.active);
  const activeTarget = Math.max(0, options.findIndex((option) => option.name.trim()));
  const error = firstActive >= 0
    ? `Enter a booth option name, or turn off ${category} applications to save without one.`
    : `Mark a named booth option active, or turn off ${category} applications to save without one.`;
  const errorId = `${applicationType}-option-error`;

  return (
    <div className="admin-option-editor">
      <label className="checkbox-label">
        <input type="checkbox" name={food ? "foodApplicationsEnabled" : "generalApplicationsEnabled"}
          checked={enabled} onChange={(event) => { setEnabled(event.target.checked); setAttempted(false); }}
          aria-describedby={`${applicationType}-help`} />
        {food ? "Food" : "General"} vendor applications open
      </label>
      <p className="form-helper" id={`${applicationType}-help`}>
        {enabled ? `Add at least one active booth option for ${category}s to select.` : `You can save this event now and add ${category} booth options later.`}
      </p>
      {children}
      <input name={`${applicationType}OptionCount`} type="hidden" value={options.length} />
      {options.map((option, index) => {
        const prefix = `${applicationType}Option:${index}`;
        const missingName = needsOption && index === firstActive;
        const missingActive = needsOption && firstActive === -1 && index === activeTarget;
        return (
          <article className="admin-option-row" key={option.id || `${applicationType}-${index}`}>
            <input name={`${prefix}:id`} type="hidden" value={option.id} />
            <input name={`${prefix}:sortOrder`} type="hidden" value={index} />
            <div className="form-grid two-column">
              <div>
                <label>
                  Booth option name
                  <input
                    name={`${prefix}:name`}
                    onChange={(event) => setOptions((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item))}
                    aria-describedby={`${prefix}-example${attempted && missingName ? " " + errorId : ""}`}
                    aria-invalid={attempted && missingName || undefined}
                    ref={(input) => { input?.setCustomValidity(missingName ? error : ""); }}
                    onInvalid={() => setAttempted(true)}
                    value={option.name}
                  />
                </label>
                <p className="form-helper" id={`${prefix}-example`}>Example: {food ? "Food Truck" : "Standard Booth"}</p>
              </div>
              <label>
                Price (defaults to $0)
                <input
                  min="0"
                  name={`${prefix}:price`}
                  onChange={(event) => setOptions((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, price: Number(event.target.value) } : item))}
                  step="0.01"
                  type="number"
                  value={option.price}
                />
              </label>
            </div>
            <label>
              Description (optional)
              <input
                name={`${prefix}:description`}
                onChange={(event) => setOptions((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, description: event.target.value } : item))}
                placeholder="Space size or setup details"
                value={option.description}
              />
            </label>
            <label>
              Capacity <small>(optional)</small>
              <input
                min="1"
                name={`${prefix}:capacity`}
                onChange={(event) => setOptions((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, capacity: event.target.value ? Number(event.target.value) : null } : item))}
                placeholder="No limit"
                type="number"
                value={option.capacity ?? ""}
              />
            </label>
            <div className="admin-option-controls">
              <label className="checkbox-label">
                <input
                  ref={(input) => { input?.setCustomValidity(missingActive ? error : ""); }}
                  onInvalid={() => setAttempted(true)}
                  aria-invalid={attempted && missingActive || undefined}
                  aria-describedby={attempted && missingActive ? errorId : undefined}
                  checked={option.active}
                  name={`${prefix}:active`}
                  onChange={(event) => setOptions((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, active: event.target.checked } : item))}
                  type="checkbox"
                />
                Active
              </label>
              <AdminConfirmButton
                confirmLabel="Remove option"
                message={`Remove “${option.name || "this option"}” from the editor? Existing applications will keep their saved selection.`}
                onConfirm={() => setOptions((current) => current.length === 1 ? [blankOption(applicationType, 0)] : current.filter((_, itemIndex) => itemIndex !== index))}
                title="Remove vendor option?"
                tone="danger"
                triggerLabel="Remove"
              />
            </div>
            {attempted && (missingName || missingActive) && <p id={errorId} role="alert">{error}</p>}
          </article>
        );
      })}
      <button
        className="button button-dark"
        onClick={() => setOptions((current) => [...current, blankOption(applicationType, current.length)])}
        type="button"
      >
        + Add {applicationType === "food" ? "food" : "vendor"} option
      </button>
    </div>
  );
}
