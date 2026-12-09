import { Link } from "react-router";
import { PutraGoLogo } from "../components/PutraGoLogo";
import { GraduationCap, Store, Bike, ArrowRight, MapPin, MessageCircle, Clock, Shield } from "lucide-react";

const C = {
  S: "#7B1C1C",
  SDark: "#521010",
  V: "#521010",
  R: "#9B2335",
  bg: "#FBF5F5",
  card: "#FFFFFF",
  muted: "#F5EDED",
  mutedFg: "#7D5252",
  fg: "#1A0808",
  gold: "#C9982A",
  border: "rgba(123,28,28,0.12)",
};

export default function LandingPage() {
  const roles = [
    { id: "student", title: "UPM User", icon: GraduationCap, color: C.S, desc: "Students, lecturers & staff — order campus meals", features: ["Browse cafes", "Track deliveries", "Chat with runners"], path: "/student/login" },
    { id: "vendor",  title: "Food Cafe",   icon: Store,         color: C.V, desc: "Manage orders and menu items",    features: ["Order dashboard", "Menu management", "Payment tracking"], path: "/vendor/login"  },
    { id: "runner",  title: "Runner",    icon: Bike,          color: C.R, desc: "Earn while delivering on campus", features: ["Accept deliveries", "GPS navigation", "Track earnings"],   path: "/runner/login"  },
  ];

  const features = [
    { icon: MapPin,        title: "Live GPS Tracking", desc: "Real-time order tracking with animated campus maps" },
    { icon: MessageCircle, title: "In-App Chat",        desc: "Communicate directly with students and runners" },
    { icon: Clock,         title: "Quick Delivery",     desc: "Fast campus-wide delivery within 15–20 minutes" },
    { icon: Shield,        title: "Secure Payments",    desc: "Touch N Go, FPX, and cash on delivery supported" },
  ];

  return (
    <div className="min-h-screen" style={{ background: C.bg }}>

      {/* ── Hero ── */}
      <div style={{ background: `linear-gradient(135deg, ${C.S} 0%, ${C.SDark} 100%)`, color: "#fff", padding: "clamp(48px,8vw,80px) 20px clamp(80px,12vw,120px)" }}>
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex justify-center mb-6">
            <PutraGoLogo size={72} light />
          </div>
          <h1 className="mb-4" style={{ fontSize: "clamp(36px,8vw,56px)", fontWeight: 800, letterSpacing: -1, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            PutraGo
          </h1>
          <p className="mb-3" style={{ fontSize: "clamp(16px,3.5vw,24px)", opacity: 0.9, fontWeight: 600 }}>
            Campus Food Delivery System
          </p>
          <p style={{ fontSize: "clamp(13px,2vw,16px)", opacity: 0.7, maxWidth: 520, margin: "0 auto" }}>
            Universiti Putra Malaysia's integrated food delivery platform connecting students, food cafes, and runners
          </p>
        </div>
      </div>

      {/* ── Role cards ── */}
      <div className="max-w-6xl mx-auto" style={{ marginTop: "clamp(-32px,-5vw,-48px)", padding: "0 16px clamp(48px,8vw,80px)" }}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <Link key={role.id} to={role.path} className="group"
                style={{ background: C.card, borderRadius: 20, padding: "clamp(20px,4vw,32px)", border: `2px solid ${C.border}`, textDecoration: "none", display: "block", transition: "all 0.25s ease", boxShadow: "0 4px 20px rgba(123,28,28,0.08)" }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-6px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(123,28,28,0.15)"; e.currentTarget.style.borderColor = role.color; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(123,28,28,0.08)"; e.currentTarget.style.borderColor = C.border; }}>
                <div style={{ width: 56, height: 56, borderRadius: 18, background: `${role.color}15`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                  <Icon size={28} color={role.color} />
                </div>
                <h3 style={{ fontSize: "clamp(18px,3vw,24px)", fontWeight: 800, color: C.fg, marginBottom: 8, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{role.title}</h3>
                <p style={{ fontSize: 14, color: C.mutedFg, marginBottom: 16, lineHeight: 1.6 }}>{role.desc}</p>
                <ul style={{ marginBottom: 20 }}>
                  {role.features.map(f => (
                    <li key={f} style={{ fontSize: 13, color: C.mutedFg, marginBottom: 6, display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 5, height: 5, borderRadius: 3, background: role.color, flexShrink: 0 }} />{f}
                    </li>
                  ))}
                </ul>
                <div style={{ display: "flex", alignItems: "center", gap: 6, color: role.color, fontWeight: 700, fontSize: 14 }}>
                  Enter Portal <ArrowRight size={15} />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* ── Features ── */}
      <div style={{ background: "#fff", padding: "clamp(48px,8vw,80px) 20px", borderTop: `1px solid ${C.border}` }}>
        <div className="max-w-6xl mx-auto">
          <h2 className="text-center" style={{ fontSize: "clamp(24px,5vw,36px)", fontWeight: 800, color: C.fg, fontFamily: "'Plus Jakarta Sans', sans-serif", marginBottom: 12 }}>
            Built for Campus Life
          </h2>
          <p className="text-center" style={{ fontSize: "clamp(13px,2vw,16px)", color: C.mutedFg, maxWidth: 520, margin: "0 auto", marginBottom: "clamp(32px,6vw,56px)" }}>
            Everything you need for seamless food delivery across UPM campus
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="text-center">
                  <div style={{ width: 52, height: 52, borderRadius: 16, background: `${C.S}08`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                    <Icon size={24} color={C.S} />
                  </div>
                  <h4 style={{ fontSize: "clamp(13px,2vw,15px)", fontWeight: 800, color: C.fg, marginBottom: 6, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{f.title}</h4>
                  <p style={{ fontSize: "clamp(11px,1.5vw,13px)", color: C.mutedFg, lineHeight: 1.6 }}>{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <div style={{ background: C.S, color: "#fff", padding: "clamp(28px,5vw,40px) 20px", textAlign: "center" }}>
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-center mb-3">
            <PutraGoLogo size={44} light />
          </div>
          <p style={{ fontSize: 13, opacity: 0.7 }}>© 2026 PutraGo · Universiti Putra Malaysia</p>
          <p style={{ fontSize: 11, opacity: 0.5, marginTop: 6 }}>Campus Food Delivery System · All Rights Reserved</p>
        </div>
      </div>
    </div>
  );
}
