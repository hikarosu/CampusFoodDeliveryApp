import { Link } from "react-router";
import { PutraGoLogo } from "../../components/PutraGoLogo";
import { ArrowLeft, AlertCircle, Eye, EyeOff, Bike } from "lucide-react";
import { useState } from "react";
import { useLogin } from "../../data/auth";

const C = {
  R: "#9B2335", RDark: "#7A1A28",
  bg: "#FBF5F5", card: "#FFFFFF", muted: "#F5EDED",
  mutedFg: "#7D5252", fg: "#1A0808", gold: "#C9982A",
  border: "rgba(123,28,28,0.12)",
};

export default function RunnerLogin() {
  const [showPw, setShowPw] = useState(false);
  const [user, setUser] = useState("RUN001");
  const [pw, setPw] = useState("password123");
  const { error, submit } = useLogin("runner", "Account temporarily locked for 15 minutes.");

  return (
    <div style={{ height: "100dvh", display: "flex", flexDirection: "column", overflow: "hidden", background: `linear-gradient(160deg, ${C.R} 0%, ${C.RDark} 100%)` }}>

      {/* Back */}
      <div style={{ padding: "10px 16px", flexShrink: 0 }}>
        <Link to="/" style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "rgba(255,255,255,0.7)", textDecoration: "none", fontSize: 12, fontWeight: 600 }}>
          <ArrowLeft size={14} /> Back to PutraGo
        </Link>
      </div>

      {/* Hero */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "8px 16px 8px", textAlign: "center", flexShrink: 0 }}>
        <div style={{ position: "relative", width: 40, height: 40 }}>
          <PutraGoLogo size={40} light />
          <div style={{ position: "absolute", bottom: -4, right: -6, background: C.gold, borderRadius: 6, padding: "1px 5px", border: "1.5px solid rgba(255,255,255,0.3)" }}>
            <span style={{ fontSize: 8, fontWeight: 800, color: "#fff" }}>RUNNER</span>
          </div>
        </div>
        <h1 style={{ color: "#fff", fontSize: 16, fontWeight: 800, fontFamily: "'Plus Jakarta Sans', sans-serif", margin: "8px 0 2px", letterSpacing: -0.3 }}>
          PutraGo Runner
        </h1>
        <p style={{ color: "rgba(255,255,255,0.65)", fontSize: 11, fontWeight: 600 }}>Earn while you ride</p>
      </div>

      {/* Form card */}
      <div style={{ flex: 1, background: C.bg, borderRadius: "20px 20px 0 0", padding: "14px 16px 12px", overflowY: "auto", boxSizing: "border-box" }}>
        <div style={{ maxWidth: 420, margin: "0 auto" }}>
          <h2 style={{ fontSize: 15, fontWeight: 800, color: C.fg, fontFamily: "'Plus Jakarta Sans', sans-serif", marginBottom: 2 }}>
            Ready to ride? 🛵
          </h2>
          <p style={{ fontSize: 11, color: C.mutedFg, marginBottom: 10 }}>Sign in to your runner account</p>

          {/* Email */}
          <div style={{ marginBottom: 8 }}>
            <label style={{ fontSize: 10, fontWeight: 700, color: C.mutedFg, textTransform: "uppercase", letterSpacing: 0.7, display: "block", marginBottom: 4 }}>
              Runner ID
            </label>
            <input
              value={user} onChange={e => setUser(e.target.value)} aria-label="Runner ID" placeholder="e.g. RUN001"
              style={{ width: "100%", background: C.muted, borderRadius: 10, padding: "9px 12px", fontSize: 13, color: C.fg, outline: "none", border: "none", boxSizing: "border-box", fontFamily: "inherit" }}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: 6, position: "relative" }}>
            <label style={{ fontSize: 10, fontWeight: 700, color: C.mutedFg, textTransform: "uppercase", letterSpacing: 0.7, display: "block", marginBottom: 4 }}>
              Password
            </label>
            <input
              type={showPw ? "text" : "password"}
              value={pw} onChange={e => setPw(e.target.value)}
              style={{ width: "100%", background: C.muted, borderRadius: 10, padding: "9px 38px 9px 12px", fontSize: 13, color: C.fg, outline: "none", border: "none", boxSizing: "border-box", fontFamily: "inherit" }}
            />
            <button onClick={() => setShowPw(s => !s)}
              style={{ position: "absolute", right: 10, top: 30, color: C.mutedFg, background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex" }}>
              {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>

          <div style={{ textAlign: "right", marginBottom: 8 }}>
            <button style={{ fontSize: 11, fontWeight: 700, color: C.R, background: "none", border: "none", cursor: "pointer" }}>
              Forgot Password?
            </button>
          </div>

          {error && (
            <div role="alert" style={{ display: "flex", gap: 6, alignItems: "flex-start", background: "rgba(212,24,60,0.08)", border: "1px solid rgba(212,24,60,0.3)", color: "#B3122F", borderRadius: 10, padding: "7px 10px", fontSize: 11, fontWeight: 600, lineHeight: 1.35, marginBottom: 8 }}>
              <AlertCircle size={13} style={{ flexShrink: 0, marginTop: 1 }} /><span>{error}</span>
            </div>
          )}
          <div style={{ marginBottom: 10 }}>
            <button style={{ width: "100%", background: C.R, color: "#fff", borderRadius: 12, padding: "11px", fontSize: 13, fontWeight: 800, border: "none", cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }} onClick={() => submit(user, pw)}>
              <Bike size={15} /> Login as Runner
            </button>
          </div>
          <p style={{ fontSize: 9.5, color: C.mutedFg, textAlign: "center", margin: "-4px 0 6px", lineHeight: 1.3 }}>Demo: password is password123 · 5 wrong attempts lock the account · an ID containing “inactive” is inactive</p>

          <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "10px 0" }}>
            <div style={{ flex: 1, height: 1, background: C.border }} />
            <span style={{ fontSize: 11, color: C.mutedFg }}>new runner?</span>
            <div style={{ flex: 1, height: 1, background: C.border }} />
          </div>

          <button style={{ width: "100%", background: C.card, color: C.R, border: `1.5px solid rgba(155,35,53,0.25)`, borderRadius: 12, padding: "9px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
            Register as a Runner →
          </button>

          <p style={{ textAlign: "center", marginTop: 10, fontSize: 11, color: C.mutedFg }}>
            <Link to="/" style={{ color: C.R, fontWeight: 700, textDecoration: "none" }}>← Back to role selection</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
