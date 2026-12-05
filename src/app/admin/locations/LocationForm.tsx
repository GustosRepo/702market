"use client";

import Image from "next/image";
import { useId, useState, useTransition, type FormEvent } from "react";
import { unstable_rethrow } from "next/navigation";
import type { MarketLocation } from "@/lib/market-locations";
import { saveLocation } from "./actions";

// Leave room for multipart fields below the default hosted request limit.
const photoBudget = 4 * 1024 * 1024;
const photoTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

async function preparePhoto(file: File) {
  if (!file.size) throw new Error("This photo is empty. Choose another image.");
  if (!photoTypes.includes(file.type)) throw new Error("Choose a JPG, PNG, WebP, or GIF photo.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Choose a photo of 10 MB or less.");
  if (file.size <= photoBudget) return file;
  if (file.type === "image/gif") throw new Error("Choose a GIF of 4 MB or less to keep its animation.");

  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  try {
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Choose a smaller version of this photo.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  } finally {
    bitmap.close();
  }
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.8));
  if (!blob || blob.size > photoBudget) throw new Error("Choose a smaller version of this photo.");
  return new File([blob], file.name, { type: blob.type });
}

export default function LocationForm({ location }: { location?: MarketLocation }) {
  const help = useId();
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setError("");
    setSaved(false);
    startTransition(async () => {
      const file = data.get("photo");
      if (file instanceof File && file.name) {
        try {
          data.set("photo", await preparePhoto(file));
        } catch (cause) {
          setError(cause instanceof DOMException ? "This photo could not be read. Choose another image." : cause instanceof Error ? cause.message : "Choose another image.");
          form.querySelector<HTMLInputElement>('input[type="file"]')?.focus();
          return;
        }
      }
      try {
        const message = await saveLocation(data);
        if (message) {
          setError(message);
          return;
        }
        if (!location) form.reset();
        const input = form.querySelector<HTMLInputElement>('input[type="file"]');
        if (input) input.value = "";
        setSaved(true);
      } catch (cause) {
        unstable_rethrow(cause);
        setError("We couldn’t confirm the save. Check the location list before retrying. Your entries are still here.");
      }
    });
  }

  return (
    <form className="admin-form" method="post" onSubmit={submit} onChange={() => { setError(""); setSaved(false); }}>
      <fieldset>
        <legend>{location?.name ?? "Add a location"}</legend>
        {location && <>
          <input type="hidden" name="id" value={location.id} />
          <Image src={location.image} alt={location.name} width={160} height={110} style={{ objectFit: "cover" }} unoptimized />
        </>}
        <label>Name (required)<input name="name" defaultValue={location?.name} required /></label>
        <label>Tagline (required)<input name="tagline" defaultValue={location?.tagline} required /></label>
        <label>Description (required)<textarea name="description" defaultValue={location?.description} rows={3} required /></label>
        <label>{location ? "Replace photo (optional)" : "Location photo (required)"}<input type="file" name="photo" accept={photoTypes.join(",")} aria-describedby={help} required={!location} /></label>
        <p className="form-helper" id={help}>JPG, PNG or WebP up to 10 MB. Animated GIF up to 4 MB.</p>
        {error && <p role="alert">{error}</p>}
        {saved && <p role="status">Location saved.</p>}
        <button className="button button-accent" disabled={pending} type="submit">{pending ? "Saving…" : location ? "Save changes" : "Add location"}</button>
      </fieldset>
    </form>
  );
}
