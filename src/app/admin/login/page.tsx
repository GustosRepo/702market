import Link from "next/link";
import { redirect } from "next/navigation";
import MarketEllaWordmark from "@/components/marketella-wordmark";
import { getAdminSession, getAdminEmails, hasSupabaseEnv } from "@/lib/admin-auth";
import { hasAdminSessionSecret } from "@/lib/admin-session";
import LoginForm from "./LoginForm";

export const metadata = { title: "Admin Login | MarketElla" };

export default async function AdminLoginPage() {
  const session = await getAdminSession();

  if (session) {
    redirect("/admin");
  }

  const isConfigured =
    hasSupabaseEnv() &&
    getAdminEmails().length > 0 &&
    hasAdminSessionSecret();

  return (
    <main className="admin-login-page">
      <section className="admin-login-panel">
        <Link className="admin-brand" href="/" aria-label="MarketElla home">
          <MarketEllaWordmark />
          <small>Admin</small>
        </Link>
        <div className="admin-login-copy">
          <p className="eyebrow">Staff login</p>
          <h1>Welcome<br /><em>back.</em></h1>
          <p>Sign in with your MarketElla staff account.</p>
        </div>
        {!isConfigured ? (
          <p className="form-error" role="status">
            Admin sign-in is currently unavailable.
          </p>
        ) : null}
        <LoginForm />
      </section>
    </main>
  );
}
