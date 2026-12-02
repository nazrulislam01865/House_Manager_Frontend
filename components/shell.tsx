"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, Building2, Users, UserRound, Wallet, Zap, Menu, Bell, Search, X } from "lucide-react";
import { Suspense, useState, type ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { Initials } from "./workspace";
const nav = [["/", "Overview", Home], ["/houses", "Houses", Building2], ["/managers", "Managers", Users], ["/residents", "Residents", UserRound], ["/rent", "Rent", Wallet], ["/electricity", "Electricity", Zap]] as const;
export function Brand() {
  return <span className="brand-mark">
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path d="M4 31V14L18 3l14 11v17" stroke="#1E3A8A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M32 14v17" stroke="#19B981" strokeWidth="4" strokeLinecap="round" />
      <g fill="#19B981">
        <rect x="11" y="16" width="6" height="6" rx="1.2" />
        <rect x="19" y="16" width="6" height="6" rx="1.2" />
        <rect x="11" y="24" width="6" height="6" rx="1.2" />
        <rect x="19" y="24" width="6" height="6" rx="1.2" />
      </g>
    </svg>
    <span>Rentora</span>
  </span>;
}
function GlobalSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  function search(path: string) {
    if (!query.trim())
      return; setExpanded(false); router.push(`${path}?search=${encodeURIComponent(query.trim())}`);
  }
  return <div className="global-search" onBlur={(e) => {
    if (!e.currentTarget.contains(e.relatedTarget))
      setExpanded(false);
  }} onKeyDown={(e) => {
    if (e.key === "Escape")
      setExpanded(false);
  }}>
    <form onSubmit={(e) => { e.preventDefault(); search("/houses"); }}>
      <Search aria-hidden="true" />
      <input aria-label="Search houses, rooms or residents" placeholder="Search houses, rooms, residents…" value={query} onFocus={() => setExpanded(true)} onChange={(e) => { setQuery(e.target.value); setExpanded(true); }} />
    </form>
    {expanded && query.trim() && <div className="search-options">
      <button onClick={() => search("/houses")}>Search houses</button>
      <button onClick={() => search("/residents")}>Search residents or assigned rooms</button>
      <button onClick={() => search("/managers")}>Search managers</button>
    </div>}
  </div>;
}
export function Shell({ children }: {
  children: ReactNode;
}) {
  const path = usePathname();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  return <div className="app-shell">
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <Link className="brand" href="/" onClick={() => setOpen(false)}>
        <Brand />
      </Link>
      <div className="workspace-label">Admin workspace</div>
      <nav aria-label="Main navigation">{nav.map(([href, label, Icon]) => {
        const active = href === "/" ? path === "/" : path.startsWith(href);
        return <Link key={href} href={href} onClick={() => setOpen(false)} className={active ? "active" : ""} aria-label={label} title={label} aria-current={active ? "page" : undefined}>
          <Icon />
          <span>{label}</span>
        </Link>;
      })}</nav>
      <Link href="/settings" className={`account ${path === "/settings" ? "active" : ""}`} onClick={() => setOpen(false)} aria-label="Administrator settings">
        <Initials name="Admin Dashboard" />
        <span>
          <strong>Administrator</strong>
          <small>Rentora</small>
        </span>
      </Link>
    </aside>
    {open && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <div className="workspace-main">
      <header className="workspace-topbar">
        <button className="mobile-menu" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        <GlobalSearch />
        <div className="header-account">
          <Link href="/settings#recent-activity" className="icon-button" aria-label="Recent activity" title="Recent activity">
            <Bell />
          </Link>
          <Link href="/settings" className="header-profile" aria-label="Account settings">
            <Initials name="Admin Dashboard" />
            <span>
              <strong>{user.name || "Admin"}</strong>
              <small>Administrator</small>
            </span>
          </Link>
        </div>
      </header>
      <main>
        <Suspense fallback={<div className="card" aria-busy="true">Loading workspace…</div>}>{children}</Suspense>
      </main>
    </div>
  </div>;
}
