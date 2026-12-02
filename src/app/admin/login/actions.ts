"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getAdminEmails, hasSupabaseEnv, isAdminEmail } from "@/lib/admin-auth";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionValue,
  getAdminSessionCookieOptions,
  hasAdminSessionSecret,
} from "@/lib/admin-session";
import { createClient } from "@/lib/supabase/server";

export type LoginFormState = {
  message: string;
};

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function loginAdmin(
  _previousState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  if (!hasSupabaseEnv() || getAdminEmails().length === 0 || !hasAdminSessionSecret()) {
    return { message: "Admin sign-in is currently unavailable." };
  }

  const email = readString(formData, "email").toLowerCase();
  const password = readString(formData, "password");

  if (!email || !password || email.length > 254 || password.length > 1024) {
    return { message: "Enter your admin email and password." };
  }

  if (!isAdminEmail(email)) {
    return { message: "The email or password is incorrect." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { message: "The email or password is incorrect." };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !isAdminEmail(user?.email)) {
    await supabase.auth.signOut();
    return { message: "The email or password is incorrect." };
  }

  const issuedAt = Date.now();
  const sessionValue = await createAdminSessionValue(issuedAt, issuedAt);

  if (!sessionValue) {
    await supabase.auth.signOut();
    return { message: "Admin sign-in is currently unavailable." };
  }

  const cookieStore = await cookies();
  cookieStore.set(
    ADMIN_SESSION_COOKIE,
    sessionValue,
    getAdminSessionCookieOptions(issuedAt),
  );

  redirect("/admin");
}
