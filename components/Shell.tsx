import Link from "next/link";
import { getViewer } from "@/lib/auth";
import { signOut } from "@/app/auth/actions";

const BPC_SITE = "https://bridgephilanthropicconsulting.com/";

export async function Shell({ active, children }: { active?: "targets" | "activity"; children: React.ReactNode }) {
  const { user, isAdmin } = await getViewer();

  return (
    <>
      <div className="utility-bar">
        <div className="wrap utility-inner">
          <span>A Bridge Philanthropic Consulting project</span>
          <div className="utility-links">
            <span className="utility-contact">support@bpc.fund</span>
            <a href={BPC_SITE}>Visit bridgephilanthropicconsulting.com ↗</a>
          </div>
        </div>
      </div>

      <header className="topbar">
        <div className="wrap topbar-inner">
          <Link href="/" className="brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/bpc-mark.png" alt="Bridge Philanthropic Consulting" width={40} height={40} />
            <span className="brand-text">
              <strong>The Meridian</strong>
              <small>Launch Outreach</small>
            </span>
          </Link>
          <nav className="nav" aria-label="Main">
            <Link href="/" aria-current={active === "targets" ? "page" : undefined}>
              Targets
            </Link>
            <Link href="/activity" aria-current={active === "activity" ? "page" : undefined}>
              Activity
            </Link>
          </nav>
          <div className="header-actions">
            {/* Guests are sent to log in first, then straight back to this form. */}
            <Link className="btn btn-primary btn-sm" href="/targets/new">
              + Add target
            </Link>
            {user ? (
              <details className="account">
                <summary aria-label={`Account menu for ${user.email}`}>
                  <span className="avatar" aria-hidden="true">
                    {user.email.charAt(0).toUpperCase()}
                  </span>
                  <span className="account-email">{user.email}</span>
                </summary>
                <div className="account-menu">
                  <p className="account-who">
                    Signed in as <strong>{user.email}</strong>
                    {isAdmin && <span className="pill cat-none">Admin</span>}
                  </p>
                  <Link href="/?show=mine">My targets</Link>
                  <form action={signOut}>
                    <button type="submit" className="menu-button">
                      Log out
                    </button>
                  </form>
                </div>
              </details>
            ) : (
              <>
                <Link className="header-link" href="/login">
                  Log in
                </Link>
                <Link className="btn btn-sm" href="/signup">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="wrap main">{children}</main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <div>
            <h2>The Meridian</h2>
            <p>Launch outreach to destinations, sponsors and partners for The Meridian.</p>
          </div>
          <div className="footer-links">
            <h2>Bridge Philanthropic Consulting</h2>
            <a href={BPC_SITE}>bridgephilanthropicconsulting.com</a>
            <span>support@bpc.fund</span>
            <span>8 W 126th St, 3rd Floor, New York, NY 10027</span>
          </div>
        </div>
        <div className="footer-strip">
          <div className="wrap">© {new Date().getFullYear()} Bridge Philanthropic Consulting. All Rights Reserved.</div>
        </div>
      </footer>
    </>
  );
}
