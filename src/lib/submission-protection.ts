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
