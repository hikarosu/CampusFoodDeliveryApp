import { Link } from "react-router";
import { PutraGoLogo } from "../../components/PutraGoLogo";
import { ArrowLeft, AlertCircle, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useLogin } from "../../data/auth";

const C = {
  S: "#7B1C1C", SDark: "#521010",
  bg: "#FBF5F5", card: "#FFFFFF", muted: "#F5EDED",
  mutedFg: "#7D5252", fg: "#1A0808", gold: "#C9982A",
  border: "rgba(123,28,28,0.12)",
};

export default function StudentLogin() {
  const [showPw, setShowPw] = useState(false);
  const [user, setUser] = useState("2023456@upm.edu.my");
  const [pw, setPw] = useState("password123");
  const { error, submit } = useLogin("student");

  return (
    <div style={{ height: "100dvh", display: "flex", flexDirection: "column", overflow: "hidden", background: `linear-gradient(160deg, ${C.S} 0%, ${C.SDark} 100%)` }}>

      {/* Back */}
      <div style={{ padding: "10px 16px", flexShrink: 0 }}>
        <Link to="/" style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "rgba(255,255,255,0.7)", textDecoration: "none", fontSize: 12, fontWeight: 600 }}>
          <ArrowLeft size={14} /> Back to PutraGo
        </Link>
      </div>

      {/* Hero */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "8px 16px 8px", textAlign: "center", flexShrink: 0 }}>
        <PutraGoLogo size={40} light />
        <h1 style={{ color: "#fff", fontSize: 16, fontWeight: 800, fontFamily: "'Plus Jakarta Sans', sans-serif", margin: "6px 0 2px", letterSpacing: -0.3 }}>
          PutraGo
        </h1>
        <p style={{ color: "rgba(255,255,255,0.65)", fontSize: 11, fontWeight: 600 }}>UPM User Portal</p>
      </div>

      {/* Form card */}
      <div style={{ flex: 1, background: C.bg, borderRadius: "20px 20px 0 0", padding: "14px 16px 12px", overflowY: "auto", boxSizing: "border-box" }}>
        <div style={{ maxWidth: 420, margin: "0 auto" }}>
          <h2 style={{ fontSize: 15, fontWeight: 800, color: C.fg, fontFamily: "'Plus Jakarta Sans', sans-serif", marginBottom: 2 }}>
            Welcome back 👋
          </h2>
          <p style={{ fontSize: 11, color: C.mutedFg, marginBottom: 10 }}>Students, lecturers & staff — sign in below</p>

          {/* UPM Email */}
          <div style={{ marginBottom: 8 }}>
            <label style={{ fontSize: 10, fontWeight: 700, color: C.mutedFg, textTransform: "uppercase", letterSpacing: 0.7, display: "block", marginBottom: 4 }}>
              UPM Email
            </label>
            <input
              value={user} onChange={e => setUser(e.target.value)} aria-label="username"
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
            <button style={{ fontSize: 11, fontWeight: 700, color: C.S, background: "none", border: "none", cursor: "pointer" }}>
              Forgot Password?
            </button>
          </div>

          {error && (
            <div role="alert" style={{ display: "flex", gap: 6, alignItems: "flex-start", background: "rgba(212,24,60,0.08)", border: "1px solid rgba(212,24,60,0.3)", color: "#B3122F", borderRadius: 10, padding: "7px 10px", fontSize: 11, fontWeight: 600, lineHeight: 1.35, marginBottom: 8 }}>
              <AlertCircle size={13} style={{ flexShrink: 0, marginTop: 1 }} /><span>{error}</span>
            </div>
          )}
          <div style={{ marginBottom: 10 }}>
            <button style={{ width: "100%", background: C.S, color: "#fff", borderRadius: 12, padding: "11px", fontSize: 13, fontWeight: 800, border: "none", cursor: "pointer", fontFamily: "inherit" }} onClick={() => submit(user, pw)}>
              Login to UPM Portal
            </button>
          </div>
          <p style={{ fontSize: 9.5, color: C.mutedFg, textAlign: "center", margin: "-4px 0 6px", lineHeight: 1.3 }}>Demo: password is password123 · 5 wrong attempts lock the account · a username containing “inactive” is inactive</p>

          <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "10px 0" }}>
            <div style={{ flex: 1, height: 1, background: C.border }} />
            <span style={{ fontSize: 11, color: C.mutedFg }}>or continue with</span>
            <div style={{ flex: 1, height: 1, background: C.border }} />
          </div>

          <button style={{ width: "100%", background: C.card, color: C.fg, border: `1.5px solid ${C.border}`, borderRadius: 12, padding: "9px", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: "inherit" }}>
            🔒 UPM Single Sign-On (SSO)
          </button>

          <p style={{ textAlign: "center", marginTop: 10, fontSize: 11, color: C.mutedFg }}>
            Not a UPM member?{" "}
            <Link to="/" style={{ color: C.S, fontWeight: 700, textDecoration: "none" }}>Go back</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
