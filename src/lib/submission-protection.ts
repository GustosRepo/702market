import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

export async function submissionLimitError(scope: "contact" | "vendor") {
  const unavailable = "Submission protection is temporarily unavailable. Please try again later.";
  const requestHeaders = await headers();
  const address = process.env.VERCEL === "1"
    ? requestHeaders.get("x-vercel-forwarded-for")?.split(",")[0].trim()
    : "127.0.0.1";
  const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!address || !isIP(address) || !secret) return unavailable;
  const identity = createHmac("sha256", secret).update(address).digest("hex");
  const { data, error } = await createAdminClient().rpc("consume_submission_attempt", {
    scope, identity_hash: identity,
  });
  if (error || typeof data !== "boolean") return unavailable;
  return data ? null : "Too many submissions from this network. Please try again in 15 minutes.";
}

export async function verifyVendorChallenge(token: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || !token || token.length > 2048) return false;
  const endpoint = process.env.E2E_TEST === "1" && process.env.NEXT_PUBLIC_SUPABASE_URL === "http://127.0.0.1:54329"
    ? "http://127.0.0.1:54329/siteverify"
    : "https://challenges.cloudflare.com/turnstile/v0/siteverify";
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return false;
    const result = await response.json();
    return result.success === true && result.action === "vendor_application";
  } catch {
    return false;
  }
}
