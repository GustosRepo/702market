"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { readImageFile, uploadAdminImage } from "@/lib/admin-image-upload";
import { createAdminClient } from "@/lib/supabase/admin";

function refreshLocations() {
  revalidatePath("/admin/locations");
  revalidatePath("/apply");
  revalidatePath("/admin/events/new");
  revalidatePath("/admin/events/[slug]/edit", "page");
}

function requiredText(form: FormData, key: string) {
  const value = form.get(key);
  if (typeof value !== "string" || !value.trim()) throw new Error(`Enter a location ${key}.`);
  return value.trim();
}

export async function saveLocation(form: FormData) {
  await requireAdmin();
  const id = form.get("id");
  for (const field of ["name", "tagline", "description"]) {
    const value = form.get(field);
    if (typeof value !== "string" || !value.trim()) return `Enter a location ${field}.`;
  }
  const values: { name: string; tagline: string; description: string; image?: string } = {
    name: requiredText(form, "name"),
    tagline: requiredText(form, "tagline"),
    description: requiredText(form, "description"),
  };
  const file = readImageFile(form, "photo");
  if (!id && !file) return "Choose a photo for the new location.";
  if (file) {
    try {
      values.image = await uploadAdminImage(file, "locations");
    } catch (error) {
      console.error("Location photo upload failed", error);
      return "The photo could not be uploaded. Choose a JPG, PNG, WebP, or GIF and try again.";
    }
  }
  const locations = createAdminClient().from("market_locations");
  const mutation = id ? locations.update(values).eq("id", id) : locations.insert(values);
  const { error } = await mutation.select("id").single();
  if (error?.code === "23505") return "A location with this name already exists. Edit that location or choose another name.";
  if (error?.code === "PGRST116") return "This location could not be found. Refresh the list before editing it again.";
  if (error) {
    console.error("Location save failed", error);
    return "We couldn’t confirm the save. Check the location list before retrying.";
  }
  refreshLocations();
}

export async function removeLocation(form: FormData) {
  await requireAdmin();
  const id = requiredText(form, "id");
  const { error } = await createAdminClient().from("market_locations").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshLocations();
}
