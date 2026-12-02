"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { APPLICATION_EMAIL_TEMPLATE_KEY, getApplicationEmailTemplate } from "@/lib/application-email";
import { validateApplicationEmailMessage } from "@/lib/application-email-template";
import { createAdminClient } from "@/lib/supabase/admin";

export type SaveConfirmationEmailState = {
  status: "idle" | "success" | "error";
  message: string;
};

export async function saveConfirmationEmail(
  _previousState: SaveConfirmationEmailState,
  formData: FormData,
): Promise<SaveConfirmationEmailState> {
  await requireAdmin();

  const value = formData.get("message");
  const message = typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim() : "";
  const validationError = validateApplicationEmailMessage(message);
  if (validationError) return { status: "error", message: validationError };

  try {
    const { subject } = await getApplicationEmailTemplate();
    const supabase = createAdminClient();
    const { error } = await supabase.from("site_content").upsert({
      key: APPLICATION_EMAIL_TEMPLATE_KEY,
      content: { subject, message },
      // Keep this row out of the public policy for active site content.
      active: false,
      updated_at: new Date().toISOString(),
    }, { onConflict: "key" });
    if (error) throw error;
  } catch (error) {
    console.error("Unable to save application email template", error);
    return { status: "error", message: "Could not save the email. Try again." };
  }

  revalidatePath("/admin/applications/confirmation-email");
  return { status: "success", message: "Saved. New applications will use this confirmation email." };
}
