import { Outlet, Link, useLocation } from "react-router";
import { PutraGoLogo } from "../components/PutraGoLogo";
import { Bell, Package, UtensilsCrossed, Clock, DollarSign, LogOut } from "lucide-react";
import { useStore } from "../data/store";

const C = {
  V: "#521010",
  bg: "#FBF5F5",
  card: "#FFFFFF",
  muted: "#F5EDED",
  mutedFg: "#7D5252",
  fg: "#1A0808",
  gold: "#C9982A",
  border: "rgba(123,28,28,0.12)",
};

const NAV = [
  { icon: Package,         label: "Orders",      path: "/vendor" },
  { icon: UtensilsCrossed, label: "Menu",         path: "/vendor/menu" },
  { icon: Clock,           label: "Prep Status",  path: "/vendor/prep" },
  { icon: DollarSign,      label: "Payments",     path: "/vendor/payments" },
];

export default function VendorLayout() {
  const location = useLocation();
  const alerts = useStore((s) => s.cafePaymentAlerts);
  const alertLink = (
    <Link to="/vendor?notification=payment-received" aria-label={`Payment notifications, ${alerts.length} unread`} className="relative grid size-11 shrink-0 place-items-center rounded-lg text-primary focus-visible:outline-2 focus-visible:outline-primary">
      <Bell size={21} />
      {alerts.length > 0 && <span className="absolute right-0 top-0 rounded-full bg-[#C9982A] px-1.5 text-xs font-bold text-[#1A0808]">{alerts.length}</span>}
    </Link>
  );
  const active = (p: string) => location.pathname === p;

  return (
    <div style={{ height: "100dvh", display: "flex", flexDirection: "column", background: C.bg, overflow: "hidden" }}>

      {/* ── Mobile top header ── */}
      <header
        className="flex md:hidden"
        style={{ height: 56, flexShrink: 0, background: C.card, borderBottom: `1px solid ${C.border}`, alignItems: "center", justifyContent: "space-between", padding: "0 16px", zIndex: 30 }}
      >
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
          <PutraGoLogo size={30} />
          <div>
            <span style={{ fontWeight: 800, fontSize: 15, color: C.V, fontFamily: "'Plus Jakarta Sans', sans-serif", display: "block" }}>PutraGo</span>
            <span style={{ fontSize: 10, color: C.mutedFg, fontWeight: 600 }}>Warung Pak Ali</span>
          </div>
        </Link>
        <div className="flex items-center gap-2">{alertLink}<div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(74,222,128,0.12)", border: "1px solid rgba(74,222,128,0.3)", borderRadius: 20, padding: "5px 10px" }}>
          <div style={{ width: 7, height: 7, borderRadius: 4, background: "#4ade80" }} />
          <span style={{ color: "#16a34a", fontSize: 12, fontWeight: 700 }}>Open</span>
        </div></div>
      </header>

      {/* ── Body row ── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

        {/* Desktop sidebar */}
        <aside className="hidden md:flex flex-col" style={{ width: 280, background: C.card, borderRight: `1px solid ${C.border}`, flexShrink: 0 }}>
          <div style={{ padding: "24px 20px", borderBottom: `1px solid ${C.border}` }}>
            <Link to="/" style={{ display: "flex", alignItems: "center", gap: 12, textDecoration: "none" }}>
              <PutraGoLogo size={42} />
              <div>
                <h1 style={{ fontSize: 20, fontWeight: 800, color: C.V, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>PutraGo</h1>
                <p style={{ fontSize: 11, color: C.mutedFg, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Food Cafe Portal</p>
              </div>
            </Link>
          </div>

          <div style={{ padding: "20px", borderBottom: `1px solid ${C.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: C.V, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: 22 }}>🍽️</div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 700, fontSize: 14, color: C.fg }}>Warung Pak Ali</p>
                <p style={{ fontSize: 12, color: C.mutedFg }}>DPP Anjung Murni</p>
              </div>
              {alertLink}
            </div>
            <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 6, background: "rgba(74,222,128,0.12)", border: "1px solid rgba(74,222,128,0.3)", borderRadius: 10, padding: "6px 12px", width: "fit-content" }}>
              <div style={{ width: 8, height: 8, borderRadius: 4, background: "#4ade80" }} />
              <span style={{ color: "#16a34a", fontSize: 12, fontWeight: 700 }}>Open</span>
            </div>
          </div>

          <nav style={{ flex: 1, padding: "16px 12px", overflowY: "auto" }}>
            {NAV.map(({ icon: Icon, label, path }) => (
              <Link key={path} to={path}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 12, marginBottom: 4, textDecoration: "none", background: active(path) ? `${C.V}12` : "transparent", color: active(path) ? C.V : C.mutedFg, fontWeight: active(path) ? 700 : 600, fontSize: 14, transition: "all 0.15s" }}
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
        <main className="min-w-0 pb-20 md:pb-0" style={{ flex: 1, overflowY: "auto" }}>
          <Outlet />
        </main>
      </div>

      {/* ── Mobile bottom tab bar ── */}
      <nav
        className="flex md:hidden"
        style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: C.card, borderTop: `1px solid ${C.border}`, paddingBottom: "env(safe-area-inset-bottom, 6px)", boxShadow: "0 -2px 16px rgba(82,16,16,0.08)", zIndex: 40 }}
      >
        {NAV.map(({ icon: Icon, label, path }) => (
          <Link key={path} to={path}
            style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "10px 4px", textDecoration: "none", color: active(path) ? C.V : C.mutedFg }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", background: active(path) ? `${C.V}14` : "transparent" }}>
              <Icon size={20} />
            </div>
            <span style={{ fontSize: 10, fontWeight: active(path) ? 700 : 600, lineHeight: 1 }}>{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
