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
  const values: { name: string; tagline: string; description: string; image?: string } = {
    name: requiredText(form, "name"),
    tagline: requiredText(form, "tagline"),
    description: requiredText(form, "description"),
  };
  const file = readImageFile(form, "photo");
  if (!id && !file) throw new Error("Choose a photo for the new location.");
  if (file) values.image = await uploadAdminImage(file, "locations");
  const locations = createAdminClient().from("market_locations");
  const mutation = id ? locations.update(values).eq("id", id) : locations.insert(values);
  const { error } = await mutation.select("id").single();
  if (error) throw new Error(error.message);
  refreshLocations();
}

export async function removeLocation(form: FormData) {
  await requireAdmin();
  const id = requiredText(form, "id");
  const { error } = await createAdminClient().from("market_locations").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshLocations();
}
