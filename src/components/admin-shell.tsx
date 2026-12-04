import Link from "next/link";
import { signOutAdmin } from "@/app/admin/actions";
import AdminSessionGuard from "@/components/admin-session-guard";
import MarketEllaWordmark from "@/components/marketella-wordmark";
import { requireAdmin } from "@/lib/admin-auth";
import { getAdminSessionPolicy } from "@/lib/admin-session";

export default async function AdminShell({ children, title }: { children: React.ReactNode; title: string }) {
  const admin = await requireAdmin();
  const { idleTimeoutMs } = getAdminSessionPolicy();

  return (
    <main className="admin-shell">
      <AdminSessionGuard idleTimeoutMs={idleTimeoutMs} />
      <aside className="admin-sidebar">
        <Link className="admin-brand" href="/admin">
          <MarketEllaWordmark />
          <small>Admin</small>
        </Link>
        <nav aria-label="Admin navigation">
          <Link href="/admin">Dashboard</Link>
          <Link href="/admin/homepage">Homepage</Link>
          <Link href="/admin/podcast">Podcast</Link>
          <Link href="/admin/events">Events</Link>
          <Link href="/admin/locations">Locations</Link>
          <Link href="/admin/applications">Applications</Link>
          <Link href="/admin/messages">Messages</Link>
          <Link href="/admin/merch">Merch</Link>
          <Link href="/admin/media">Media</Link>
          <Link href="/admin/guide">Admin guide</Link>
          <Link href="/">View site ↗</Link>
        </nav>
        <p className="admin-preview-note">Signed in<br />{admin.email}</p>
      </aside>
      <section className="admin-content">
        <header className="admin-topbar">
          <p className="eyebrow">MarketElla admin</p>
          <div className="admin-user-menu">
            <span className="admin-user">{admin.email}</span>
            <form action={signOutAdmin}>
              <button className="text-button" type="submit">Sign out</button>
            </form>
          </div>
        </header>
        <div className="admin-page-heading"><p className="eyebrow">Workspace</p><h1>{title}</h1></div>
        {children}
      </section>
    </main>
  );
}
