import { Outlet, Link, useLocation } from "react-router";
import { useStore } from "../data/store";
import { PutraGoLogo } from "../components/PutraGoLogo";
import { LayoutDashboard, ListOrdered, Navigation, Package as PackageIcon, MessageCircle, LogOut, Bell } from "lucide-react";
import { useState } from "react";

const C = {
  R: "#9B2335",
  bg: "#FBF5F5",
  card: "#FFFFFF",
  muted: "#F5EDED",
  mutedFg: "#7D5252",
  fg: "#1A0808",
  gold: "#C9982A",
  border: "rgba(123,28,28,0.12)",
};

const NAV = [
  { icon: LayoutDashboard, label: "Dashboard",       path: "/runner" },
  { icon: ListOrdered,     label: "Available Jobs",  path: "/runner/jobs" },
  { icon: Navigation,      label: "Navigation",      path: "/runner/navigation" },
  { icon: PackageIcon,     label: "Active Delivery", path: "/runner/delivery" },
  { icon: MessageCircle,   label: "Chat",            path: "/runner/chat" },
  { icon: Bell,            label: "Notifications",   path: "/runner/notifications" },
];

const TAB = [
  { icon: LayoutDashboard, label: "Home",     path: "/runner" },
  { icon: ListOrdered,     label: "Jobs",     path: "/runner/jobs" },
  { icon: Navigation,      label: "Navigate", path: "/runner/navigation" },
  { icon: PackageIcon,     label: "Delivery", path: "/runner/delivery" },
  { icon: MessageCircle,   label: "Chat",     path: "/runner/chat" },
];

export default function RunnerLayout() {
  const location = useLocation();
  const [online, setOnline] = useState(true);
  const unread = useStore((s) => s.rNotifs.filter((n) => !n.read).length);
  const active = (p: string) => location.pathname === p;

  return (
    <div style={{ height: "100dvh", display: "flex", flexDirection: "column", background: C.bg, overflow: "hidden" }}>

      {/* ── Mobile top header ── */}
      <header
        className="md:hidden"
        style={{ height: 56, flexShrink: 0, background: C.card, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", zIndex: 30 }}
      >
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
          <PutraGoLogo size={30} />
          <div>
            <span style={{ fontWeight: 800, fontSize: 15, color: C.R, fontFamily: "'Plus Jakarta Sans', sans-serif", display: "block" }}>PutraGo</span>
            <span style={{ fontSize: 10, color: C.mutedFg, fontWeight: 600 }}>Haziq Hamdan</span>
          </div>
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Link to="/runner/notifications" aria-label="Notifications" style={{ position: "relative", color: C.mutedFg, display: "flex" }}>
          <Bell size={22} />
          {unread > 0 && <span style={{ position: "absolute", top: -4, right: -4, width: 15, height: 15, background: C.gold, borderRadius: 8, fontSize: 9, fontWeight: 800, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{unread}</span>}
        </Link>
        <button
          onClick={() => setOnline(o => !o)}
          style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 20, border: "none", cursor: "pointer", background: online ? "rgba(74,222,128,0.12)" : C.muted, outline: online ? "1px solid rgba(74,222,128,0.3)" : `1px solid ${C.border}` }}
        >
          <div style={{ width: 7, height: 7, borderRadius: 4, background: online ? "#4ade80" : "#6b7280" }} />
          <span style={{ fontSize: 12, fontWeight: 700, color: online ? "#16a34a" : C.mutedFg }}>{online ? "Online" : "Offline"}</span>
        </button>
        </div>
      </header>

      {/* ── Body row ── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

        {/* Desktop sidebar */}
        <aside className="hidden md:flex flex-col" style={{ width: 280, background: C.card, borderRight: `1px solid ${C.border}`, flexShrink: 0 }}>
          <div style={{ padding: "24px 20px", borderBottom: `1px solid ${C.border}` }}>
            <Link to="/" style={{ display: "flex", alignItems: "center", gap: 12, textDecoration: "none" }}>
              <PutraGoLogo size={42} />
              <div>
                <h1 style={{ fontSize: 20, fontWeight: 800, color: C.R, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>PutraGo</h1>
                <p style={{ fontSize: 11, color: C.mutedFg, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Runner Portal</p>
              </div>
            </Link>
          </div>

          <div style={{ padding: "20px", borderBottom: `1px solid ${C.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <div style={{ width: 48, height: 48, borderRadius: 24, background: C.R, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: 16 }}>HH</div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 700, fontSize: 14, color: C.fg }}>Haziq Hamdan</p>
                <p style={{ fontSize: 12, color: C.mutedFg }}>GS2023-0047</p>
              </div>
            </div>
            <button onClick={() => setOnline(o => !o)}
              style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "10px 16px", borderRadius: 12, border: "none", cursor: "pointer", background: online ? "rgba(74,222,128,0.15)" : C.muted, outline: online ? "1.5px solid rgba(74,222,128,0.4)" : `1.5px solid ${C.border}` }}>
              <div style={{ width: 8, height: 8, borderRadius: 4, background: online ? "#4ade80" : "#6b7280" }} />
              <span style={{ fontSize: 13, fontWeight: 700, color: online ? "#16a34a" : C.mutedFg }}>{online ? "Online" : "Offline"}</span>
            </button>
          </div>

          <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.border}` }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: C.mutedFg, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 12 }}>Today's Stats</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[["RM 24.00","Earnings"],["6","Deliveries"],["4.9 ⭐","Rating"],["2.1 km","Distance"]].map(([v,l]) => (
                <div key={l} style={{ background: C.muted, borderRadius: 10, padding: "10px 12px", textAlign: "center" }}>
                  <p style={{ fontSize: 15, fontWeight: 800, color: C.R }}>{v}</p>
                  <p style={{ fontSize: 10, color: C.mutedFg }}>{l}</p>
                </div>
              ))}
            </div>
          </div>

          <nav style={{ flex: 1, padding: "16px 12px", overflowY: "auto" }}>
            {NAV.map(({ icon: Icon, label, path }) => (
              <Link key={path} to={path}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 12, marginBottom: 4, textDecoration: "none", background: active(path) ? `${C.R}12` : "transparent", color: active(path) ? C.R : C.mutedFg, fontWeight: active(path) ? 700 : 600, fontSize: 14, transition: "all 0.15s" }}
                onMouseEnter={e => { if (!active(path)) e.currentTarget.style.background = C.muted; }}
                onMouseLeave={e => { if (!active(path)) e.currentTarget.style.background = "transparent"; }}>
                <Icon size={20} />{label}
              </Link>
            ))}
          </nav>

          <div style={{ padding: "16px 20px", borderTop: `1px solid ${C.border}` }}>
            <Link to="/"
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 12, textDecoration: "none", color: C.mutedFg, fontSize: 14, fontWeight: 600 }}
              onMouseEnter={e => { e.currentTarget.style.background = C.muted; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
              <LogOut size={18} />Logout
            </Link>
          </div>
        </aside>

        {/* Page content */}
        <main className="pb-20 md:pb-0" style={{ flex: 1, overflowY: "auto" }}>
          <Outlet />
        </main>
      </div>

      {/* ── Mobile bottom tab bar ── */}
      <nav
        className="md:hidden"
        style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: C.card, borderTop: `1px solid ${C.border}`, display: "flex", paddingBottom: "env(safe-area-inset-bottom, 6px)", boxShadow: "0 -2px 16px rgba(155,35,53,0.08)", zIndex: 40 }}
      >
        {TAB.map(({ icon: Icon, label, path }) => (
          <Link key={path} to={path}
            style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "10px 4px", textDecoration: "none", color: active(path) ? C.R : C.mutedFg }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", background: active(path) ? `${C.R}14` : "transparent" }}>
              <Icon size={20} />
            </div>
            <span style={{ fontSize: 10, fontWeight: active(path) ? 700 : 600, lineHeight: 1 }}>{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
