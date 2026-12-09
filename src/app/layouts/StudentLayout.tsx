import { Outlet, Link, useLocation } from "react-router";
import { useStore } from "../data/store";
import { PutraGoLogo } from "../components/PutraGoLogo";
import { Home, Search, ShoppingCart, History, Bell, MessageCircle, MapPin, LogOut } from "lucide-react";

const C = {
  S: "#7B1C1C",
  bg: "#FBF5F5",
  card: "#FFFFFF",
  muted: "#F5EDED",
  mutedFg: "#7D5252",
  fg: "#1A0808",
  gold: "#C9982A",
  border: "rgba(123,28,28,0.12)",
};

const NAV = [
  { icon: Home,          label: "Home",         path: "/student" },
  { icon: Search,        label: "Browse",        path: "/student/menu" },
  { icon: ShoppingCart,  label: "Checkout",      path: "/student/checkout" },
  { icon: History,       label: "Orders",        path: "/student/orders" },
  { icon: MapPin,        label: "Tracking",      path: "/student/tracking" },
  { icon: MessageCircle, label: "Chat",          path: "/student/chat" },
  { icon: Bell,          label: "Notifications", path: "/student/notifications" },
];

const TAB = [
  { icon: Home,          label: "Home",   path: "/student" },
  { icon: Search,        label: "Browse", path: "/student/menu" },
  { icon: History,       label: "Orders", path: "/student/orders" },
  { icon: MapPin,        label: "Track",  path: "/student/tracking" },
  { icon: MessageCircle, label: "Chat",   path: "/student/chat" },
];

export default function StudentLayout() {
  const location = useLocation();
  const paymentPage = location.pathname.startsWith("/student/payment/");
  const checkoutPage = location.pathname === "/student/checkout";
  const unread = useStore((s) => s.notifs.filter((n) => !n.read).length);
  const active = (p: string) => location.pathname === p;

  return (
    <div style={{ height: "100dvh", display: "flex", flexDirection: "column", background: C.bg, overflow: "hidden" }}>

      {/* ── Mobile top header ── */}
      <header
        className={paymentPage ? "flex" : "flex md:hidden"}
        style={{ height: 56, flexShrink: 0, background: C.card, borderBottom: `1px solid ${C.border}`, alignItems: "center", justifyContent: "space-between", padding: "0 16px", zIndex: 30 }}
      >
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
          <PutraGoLogo size={30} />
          <span style={{ fontWeight: 800, fontSize: 18, color: C.S, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>PutraGo</span>
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Link to="/student/notifications" aria-label={`Notifications${unread ? ` (${unread} unread)` : ""}`} className="relative grid size-11 place-items-center focus-visible:outline-2 focus-visible:outline-primary" style={{ color: C.mutedFg }}>
            <Bell size={22} />
            {unread > 0 && <span style={{ position: "absolute", top: -4, right: -4, width: 15, height: 15, background: C.gold, borderRadius: 8, fontSize: 9, fontWeight: 800, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{unread}</span>}
          </Link>
          <div style={{ width: 34, height: 34, borderRadius: 17, background: C.S, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: 13 }}>AZ</div>
        </div>
      </header>

      {/* ── Body row ── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

        {/* Desktop sidebar */}
        {!paymentPage && <aside className="hidden md:flex flex-col" style={{ width: 280, background: C.card, borderRight: `1px solid ${C.border}`, flexShrink: 0 }}>
          <div style={{ padding: "24px 20px", borderBottom: `1px solid ${C.border}` }}>
            <Link to="/" style={{ display: "flex", alignItems: "center", gap: 12, textDecoration: "none" }}>
              <PutraGoLogo size={42} />
              <div>
                <h1 style={{ fontSize: 20, fontWeight: 800, color: C.S, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>PutraGo</h1>
                <p style={{ fontSize: 11, color: C.mutedFg, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>UPM User Portal</p>
              </div>
            </Link>
          </div>

          <div style={{ padding: "20px", borderBottom: `1px solid ${C.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 48, height: 48, borderRadius: 24, background: C.S, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: 16 }}>AZ</div>
              <div>
                <p style={{ fontWeight: 700, fontSize: 14, color: C.fg }}>Ahmad Zafran</p>
                <p style={{ fontSize: 12, color: C.mutedFg }}>2023456@student.upm</p>
              </div>
            </div>
          </div>

          <nav style={{ flex: 1, padding: "16px 12px", overflowY: "auto" }}>
            {NAV.map(({ icon: Icon, label, path }) => (
              <Link key={path} to={path}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 12, marginBottom: 4, textDecoration: "none", background: active(path) ? `${C.S}12` : "transparent", color: active(path) ? C.S : C.mutedFg, fontWeight: active(path) ? 700 : 600, fontSize: 14, transition: "all 0.15s" }}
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
        </aside>}

        {/* Page content */}
        <main className={paymentPage ? "min-w-0" : "min-w-0 pb-20 md:pb-0"} style={{ flex: 1, overflowY: "auto" }}>
          {checkoutPage && <div className="hidden h-14 items-center justify-end gap-3 border-b bg-white px-6 md:flex">
            <Link to="/student/notifications" aria-label={`Notifications${unread ? ` (${unread} unread)` : ""}`} className="relative grid size-11 place-items-center rounded-lg text-primary focus-visible:outline-2 focus-visible:outline-primary">
              <Bell size={22} />
              {unread > 0 && <span className="absolute right-0 top-0 rounded-full bg-[#C9982A] px-1 text-xs font-bold text-[#1A0808]">{unread}</span>}
            </Link>
            <span className="grid size-9 place-items-center rounded-full bg-primary text-sm font-bold text-white">AZ</span>
          </div>}
          <Outlet />
        </main>
      </div>

      {/* ── Mobile bottom tab bar ── */}
      {!paymentPage && <nav
        className="flex md:hidden"
        style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: C.card, borderTop: `1px solid ${C.border}`, paddingBottom: "env(safe-area-inset-bottom, 6px)", boxShadow: "0 -2px 16px rgba(123,28,28,0.08)", zIndex: 40 }}
      >
        {TAB.map(({ icon: Icon, label, path }) => (
          <Link key={path} to={path}
            style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "10px 4px", textDecoration: "none", color: active(path) ? C.S : C.mutedFg }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", background: active(path) ? `${C.S}14` : "transparent" }}>
              <Icon size={20} />
            </div>
            <span style={{ fontSize: 10, fontWeight: active(path) ? 700 : 600, lineHeight: 1 }}>{label}</span>
          </Link>
        ))}
      </nav>}
    </div>
  );
}
