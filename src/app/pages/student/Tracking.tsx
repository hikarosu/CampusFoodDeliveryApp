import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router";
import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { MapPin, Phone, MessageCircle, Package, CheckCircle2, Clock, Zap, WifiOff } from "lucide-react";
import { DemoBar, DemoToggle, Notice } from "../../components/proto";
import { useStore, setNet, statusInfo, isActive, RUNNER_NAME } from "../../data/store";

// ── Campus map data ─────────────────────────────────────────
const STUDENT_ROUTE = [
  { x: 113, y: 300 },
  { x: 198, y: 300 },
  { x: 198, y: 240 },
  { x: 504, y: 240 },
  { x: 504, y: 300 },
];

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }

function getRiderPos(t: number, route: { x: number; y: number }[]) {
  const n = route.length - 1;
  const seg = Math.min(Math.floor(t * n), n - 1);
  const segT = t * n - seg;
  return { x: lerp(route[seg].x, route[seg + 1].x, segT), y: lerp(route[seg].y, route[seg + 1].y, segT) };
}

function buildPath(t: number, route: { x: number; y: number }[], full = false) {
  if (full) return route.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const n = route.length - 1;
  const seg = Math.min(Math.floor(t * n), n - 1);
  const segT = t * n - seg;
  let d = `M${route[0].x},${route[0].y}`;
  for (let i = 1; i <= seg; i++) d += ` L${route[i].x},${route[i].y}`;
  if (seg < n) d += ` L${lerp(route[seg].x, route[seg + 1].x, segT)},${lerp(route[seg].y, route[seg + 1].y, segT)}`;
  return d;
}

// ── Campus SVG map ──────────────────────────────────────────
function CampusMap({ progress, route, pulse, showRider }: { progress: number; route: typeof STUDENT_ROUTE; pulse: boolean; showRider: boolean }) {
  const rider = getRiderPos(progress, route);
  const dest  = route[route.length - 1];
  const pickup = route[0];

  return (
    <svg width="100%" height="100%" viewBox="0 0 800 480" preserveAspectRatio="xMidYMid meet" style={{ display: "block" }}>
      <rect width="800" height="480" fill="#d4edda" />
      <rect width="800" height="480" fill="url(#cg)" opacity="0.4" />
      <defs>
        <linearGradient id="cg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c8e6c9" /><stop offset="100%" stopColor="#e8f5e9" />
        </linearGradient>
      </defs>

      {/* Green patches */}
      <rect x="218" y="30"  width="162" height="72" rx="8" fill="#c8e6c9" opacity="0.5" />
      <rect x="608" y="30"  width="182" height="72" rx="8" fill="#c8e6c9" opacity="0.45" />
      <rect x="50"  y="375" width="130" height="85" rx="8" fill="#c8e6c9" opacity="0.4" />
      <rect x="218" y="375" width="162" height="85" rx="8" fill="#c8e6c9" opacity="0.4" />

      {/* Lake */}
      <ellipse cx="113" cy="65" rx="60" ry="40" fill="#b3e5fc" opacity="0.8" />
      <ellipse cx="113" cy="65" rx="60" ry="40" fill="none" stroke="#64b5f6" strokeWidth="1.5" />
      <text x="113" y="60" textAnchor="middle" fontSize="11" fill="#01579b" fontWeight="700">Tasik</text>
      <text x="113" y="74" textAnchor="middle" fontSize="11" fill="#01579b" fontWeight="700">UPM</text>

      {/* Roads – main E-W */}
      <rect x="0" y="228" width="800" height="24" fill="#d4c09a" />
      <rect x="0" y="231" width="800" height="18" fill="#e8d5b0" />
      <line x1="0" y1="240" x2="800" y2="240" stroke="white" strokeWidth="1.5" strokeDasharray="22 14" opacity="0.55" />

      {/* Roads – main N-S */}
      <rect x="388" y="0" width="24" height="480" fill="#d4c09a" />
      <rect x="391" y="0" width="18" height="480" fill="#e8d5b0" />
      <line x1="400" y1="0" x2="400" y2="480" stroke="white" strokeWidth="1.5" strokeDasharray="22 14" opacity="0.55" />

      {/* Roads – west N-S */}
      <rect x="190" y="0" width="16" height="480" fill="#ddd0b5" />
      <rect x="193" y="0" width="10" height="480" fill="#ece0c5" />

      {/* Roads – north/south E-W */}
      <rect x="0" y="108" width="800" height="16" fill="#ddd0b5" />
      <rect x="0" y="111" width="800" height="10" fill="#ece0c5" />
      <rect x="0" y="356" width="800" height="16" fill="#ddd0b5" />
      <rect x="0" y="359" width="800" height="10" fill="#ece0c5" />

      {/* Roads – east N-S */}
      <rect x="590" y="0" width="16" height="480" fill="#ddd0b5" />
      <rect x="593" y="0" width="10" height="480" fill="#ece0c5" />

      {/* Buildings */}
      <rect x="48"  y="28"  width="134" height="74" rx="8" fill="#fff3e0" stroke="#ffa726" strokeWidth="1.5" />
      <text x="115" y="60" textAnchor="middle" fontSize="13" fill="#e65100" fontWeight="700">Fakulti</text>
      <text x="115" y="77" textAnchor="middle" fontSize="11" fill="#f57c00">Kejuruteraan</text>

      <rect x="48"  y="130" width="134" height="90" rx="8" fill="#e8eaf6" stroke="#7986cb" strokeWidth="1.5" />
      <text x="115" y="175" textAnchor="middle" fontSize="13" fill="#283593" fontWeight="700">Pusat Kesihatan</text>
      <text x="115" y="192" textAnchor="middle" fontSize="10" fill="#3949ab">UPM</text>

      <rect x="218" y="130" width="162" height="90" rx="8" fill="#fff8e1" stroke="#ffca28" strokeWidth="2" />
      <text x="299" y="167" textAnchor="middle" fontSize="12" fill="#e65100" fontWeight="700">Perpustakaan</text>
      <text x="299" y="183" textAnchor="middle" fontSize="12" fill="#e65100" fontWeight="700">Sultan Abdul</text>
      <text x="299" y="199" textAnchor="middle" fontSize="11" fill="#f57c00">Samad</text>

      <rect x="428" y="28"  width="154" height="74" rx="8" fill="#fff3e0" stroke="#ffa726" strokeWidth="1.5" />
      <text x="505" y="60" textAnchor="middle" fontSize="13" fill="#e65100" fontWeight="700">Fakulti Sains</text>
      <text x="505" y="77" textAnchor="middle" fontSize="11" fill="#f57c00">& Teknologi</text>

      <rect x="428" y="130" width="154" height="90" rx="8" fill="#e3f2fd" stroke="#42a5f5" strokeWidth="1.5" />
      <text x="505" y="175" textAnchor="middle" fontSize="13" fill="#0d47a1" fontWeight="700">Pejabat Pengurusan</text>
      <text x="505" y="192" textAnchor="middle" fontSize="10" fill="#1565c0">UPM</text>

      {/* DPP Anjung Murni – PICKUP */}
      <rect x="48"  y="258" width="130" height="84" rx="8" fill="#fce8ec" stroke="#f06292" strokeWidth="2" />
      <text x="113" y="292" textAnchor="middle" fontSize="13" fill="#880e4f" fontWeight="700">DPP Anjung</text>
      <text x="113" y="309" textAnchor="middle" fontSize="13" fill="#880e4f" fontWeight="700">Murni</text>
      <text x="113" y="325" textAnchor="middle" fontSize="10" fill="#c2185b">Cafeteria</text>

      {/* Kolej Kelima – DESTINATION */}
      <rect x="428" y="258" width="154" height="84" rx="8" fill="#e8f5e9" stroke="#43a047" strokeWidth="2.5" />
      <text x="505" y="292" textAnchor="middle" fontSize="13" fill="#1b5e20" fontWeight="700">Kolej Kelima</text>
      <text x="505" y="309" textAnchor="middle" fontSize="13" fill="#1b5e20" fontWeight="700">Block C</text>
      <text x="505" y="325" textAnchor="middle" fontSize="10" fill="#2e7d32">Room 214</text>

      <rect x="618" y="258" width="164" height="84" rx="8" fill="#f3e5f5" stroke="#ab47bc" strokeWidth="1.5" />
      <text x="700" y="300" textAnchor="middle" fontSize="13" fill="#4a148c" fontWeight="700">Dewan Besar</text>
      <text x="700" y="317" textAnchor="middle" fontSize="10" fill="#6a1b9a">UPM</text>

      <rect x="618" y="372" width="164" height="88" rx="8" fill="#f1f8e9" stroke="#7cb342" strokeWidth="1.5" />
      <text x="700" y="412" textAnchor="middle" fontSize="13" fill="#33691e" fontWeight="700">Kompleks</text>
      <text x="700" y="429" textAnchor="middle" fontSize="11" fill="#558b2f">Sukan UPM</text>

      {/* Route */}
      <path d={buildPath(1, route, true)} stroke="rgba(201,152,42,0.25)" strokeWidth="4" strokeDasharray="10 6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {showRider && <path d={buildPath(progress, route)} stroke="#C9982A" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />}

      {/* Pickup marker */}
      <circle cx={pickup.x} cy={pickup.y} r="14" fill="#7B1C1C" stroke="white" strokeWidth="2.5" />
      <text x={pickup.x} y={pickup.y + 5} textAnchor="middle" fontSize="13" fill="white" fontWeight="900">P</text>

      {/* Destination – pulsing */}
      <g style={{ transformBox: "fill-box", transformOrigin: "center", transform: pulse ? "scale(2.2)" : "scale(1)", opacity: pulse ? 0 : 0.55, transition: "transform 1s ease-out, opacity 1s ease-out" }}>
        <circle cx={dest.x} cy={dest.y} r="16" fill="none" stroke="#C9982A" strokeWidth="2.5" />
      </g>
      <circle cx={dest.x} cy={dest.y} r="14" fill="#7B1C1C" stroke="white" strokeWidth="2.5" />
      <text x={dest.x} y={dest.y + 5} textAnchor="middle" fontSize="13" fill="white" fontWeight="900">D</text>

      {/* Rider */}
      {showRider && (
        <g>
          <circle cx={rider.x} cy={rider.y} r="26" fill="#9B2335" opacity="0.15" />
          <circle cx={rider.x} cy={rider.y} r="18" fill="#9B2335" stroke="white" strokeWidth="3" />
          <text x={rider.x} y={rider.y + 6} textAnchor="middle" fontSize="16">🛵</text>
        </g>
      )}

      {/* ETA chip embedded in map */}
      <rect x="12" y="12" width={showRider ? 140 : 300} height="32" rx="10" fill="rgba(255,255,255,0.92)" />
      <text x="26" y="31" fontSize="13" fill="#C9982A" fontWeight="800">⚡</text>
      <text x="44" y="31" fontSize="12" fill="#1A0808" fontWeight="700">{!showRider ? "Live runner location starts once in transit" : progress >= 0.96 ? "Arriving now!" : `~${Math.max(0, Math.round((1 - progress) * 8))} min away`}</text>
    </svg>
  );
}

// ── Main page ───────────────────────────────────────────────
export default function StudentTracking() {
  const [params] = useSearchParams();
  const orders = useStore((s) => s.orders).filter((o) => o.mine);
  const netUser = useStore((s) => s.net.student);
  const order = orders.find((o) => o.id === params.get("order")) ?? orders.find(isActive) ?? orders[0];

  const [pulse, setPulse] = useState(false);
  const [snap, setSnap] = useState({ pos: order?.progress ?? 0, at: order?.locUpdatedAt ?? null as string | null });
  const [disp, setDisp] = useState(snap.pos);

  const inTransit = order?.status === "transit";
  const lost = inTransit && (!netUser || (order?.pendingLoc ?? 0) > 0);

  // Latest location the customer's device has actually received; frozen while connectivity is lost.
  useEffect(() => {
    if (order && inTransit && !lost) setSnap({ pos: order.progress, at: order.locUpdatedAt });
  }, [order?.progress, order?.locUpdatedAt, inTransit, lost]);
  useEffect(() => {
    const t = setInterval(() => setDisp((d) => d + (snap.pos - d) * 0.15), 100);
    return () => clearInterval(t);
  }, [snap.pos]);
  useEffect(() => {
    const t = setInterval(() => setPulse((p) => !p), 1000);
    return () => clearInterval(t);
  }, []);

  if (!order) {
    return (
      <div className="p-3">
        <h1 className="mb-3">Track Order</h1>
        <Card className="p-6 text-center">
          <Package className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm font-semibold mb-1">No orders to track</p>
          <Link to="/student/menu"><Button className="bg-primary h-8 text-xs mt-2">Browse Cafes</Button></Link>
        </Card>
      </div>
    );
  }

  const info = statusInfo(order);
  const etaMin = Math.max(0, Math.round((1 - disp) * 8));
  const arrived = inTransit && disp >= 0.94;
  const st = order.status;
  const steps = [
    { label: "Order Created",     done: st !== "cancelled", time: order.date },
    { label: "Order Received",    done: ["received", "preparing", "ready", "transit", "delivered"].includes(st), time: "Payment confirmed" },
    { label: "Food is being prepared", done: ["preparing", "ready", "transit", "delivered"].includes(st), time: st === "preparing" ? `${order.prep}% done` : "Cafe preparation" },
    { label: "Order In Transit",  done: st === "transit" || st === "delivered", time: order.runner ? `Runner: ${order.runner}` : "Waiting for a runner" },
    { label: "Order Delivered",   done: st === "delivered", time: st === "delivered" ? order.date : "Estimated 10–15 min" },
  ];
  const hasRunner = !!order.runner && isActive(order);
  const subtotal = order.total - order.deliveryFee;

  return (
    <div className="p-3 h-full flex flex-col gap-3 overflow-y-auto lg:overflow-visible">

      {/* ── Header ── */}
      <div className="flex items-center justify-between flex-shrink-0 gap-2">
        <div className="min-w-0">
          <h1>Track Order</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Order #{order.id}</p>
        </div>
        <Badge className={`text-xs px-2 py-1 flex-shrink-0 ${st === "delivered" ? "bg-green-600 text-white" : st === "transit" ? "bg-accent text-accent-foreground" : st === "cancelled" ? "bg-destructive text-white" : st === "created" ? "bg-muted text-foreground" : "bg-primary text-white"}`}>
          {info.label}
        </Badge>
      </div>
      <p className="text-[11px] text-muted-foreground -mt-2 flex-shrink-0">{info.sub}</p>

      {lost && (
        <Notice tone="warn"><span className="flex items-center gap-1.5"><WifiOff className="h-3 w-3" />Live location temporarily unavailable. Reconnecting...</span></Notice>
      )}

      {/* ── Main grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 flex-1 min-h-0">

        <div className="lg:col-span-2 relative min-h-[280px]">
          <Card className="h-full overflow-hidden">
            <CampusMap progress={disp} route={STUDENT_ROUTE} pulse={pulse} showRider={inTransit} />

            {/* Live-location indicator */}
            {inTransit && (
              <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm rounded-full px-2 py-1 shadow-md flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${lost ? "bg-accent" : "bg-green-600 animate-pulse"}`} />
                <span className="text-[10px] font-semibold">{lost ? "Reconnecting" : "Live"}</span>
                {snap.at && <span className="text-[10px] text-muted-foreground">· Updated {snap.at}</span>}
              </div>
            )}

            {/* Legend */}
            <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg px-2.5 py-1.5 shadow-md space-y-0.5">
              {[["#7B1C1C", `P = ${order.vendor}`], ["#7B1C1C", "D = Kolej Kelima"], ...(inTransit ? [["#9B2335", "🛵 Runner"]] : [])].map(([c, l]) => (
                <div key={l} className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: c }} />
                  <span className="text-[10px] text-muted-foreground">{l}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* ── Sidebar ── */}
        <div className="space-y-2 lg:overflow-y-auto">

          {/* Rider info */}
          <Card className="p-3">
            <div className="flex items-center gap-2 mb-2.5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center font-bold text-primary text-xs flex-shrink-0">
                {hasRunner ? "HR" : "—"}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold">{hasRunner ? RUNNER_NAME : order.runnerDelayed && isActive(order) ? "Waiting for Runner" : "Runner not assigned yet"}</p>
                <p className="text-[10px] text-muted-foreground">{hasRunner ? "Your Runner · ⭐ 4.9" : order.runnerDelayed && isActive(order) ? "No Runner is available at the moment. Your delivery request is in the waiting queue." : "You can chat once a runner is assigned"}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1 h-8 text-xs" disabled={!hasRunner}>
                <Phone className="h-3 w-3 mr-1" />Call
              </Button>
              {hasRunner ? (
                <Link to={`/student/chat?order=${order.id}`} className="flex-1">
                  <Button className="w-full h-8 text-xs bg-primary"><MessageCircle className="h-3 w-3 mr-1" />Chat</Button>
                </Link>
              ) : (
                <Button className="flex-1 h-8 text-xs bg-primary" disabled><MessageCircle className="h-3 w-3 mr-1" />Chat</Button>
              )}
            </div>
          </Card>

          {/* ETA */}
          {inTransit && (
            <Card className="p-3 bg-gradient-to-br from-primary/5 to-transparent border-primary/20">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Zap className="h-3.5 w-3.5 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground">Estimated Arrival</p>
                  <p className="text-sm font-bold text-primary">{arrived ? "Arriving now!" : `${etaMin} min`}</p>
                </div>
              </div>
            </Card>
          )}

          {/* Order timeline */}
          <Card className="p-3">
            <p className="text-xs font-semibold mb-2">Order Progress</p>
            <div className="space-y-0">
              {steps.map((step, idx) => (
                <div key={step.label} className="flex items-start gap-2">
                  <div className="flex flex-col items-center flex-shrink-0">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center ${step.done ? "bg-primary" : "bg-muted"}`}>
                      {step.done ? <CheckCircle2 className="h-3 w-3 text-white" /> : <Clock className="h-3 w-3 text-muted-foreground" />}
                    </div>
                    {idx < steps.length - 1 && <div className={`w-0.5 h-5 ${step.done ? "bg-primary" : "bg-muted"}`} />}
                  </div>
                  <div className="pt-0.5 pb-2 min-w-0">
                    <p className={`text-xs leading-tight ${step.done ? "font-medium text-foreground" : "text-muted-foreground"}`}>{step.label}</p>
                    <p className="text-[10px] text-muted-foreground">{step.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Order summary */}
          <Card className="p-3">
            <p className="text-xs font-semibold mb-2">Order Summary</p>
            <div className="space-y-1.5">
              <div className="flex items-start gap-2">
                <Package className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-[10px] font-medium">Items · {order.vendor}</p>
                  {order.items.map((i) => <p key={i.name} className="text-[10px] text-muted-foreground">{i.name} ×{i.qty}</p>)}
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] font-medium">Delivery Address</p>
                  <p className="text-[10px] text-muted-foreground">{order.address}</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Payment */}
          <Card className="p-3">
            <p className="text-xs font-semibold mb-2">Payment</p>
            <div className="space-y-1">
              {[["Subtotal", `RM ${subtotal.toFixed(2)}`], ["Delivery Fee", `RM ${order.deliveryFee.toFixed(2)}`]].map(([k, v]) => (
                <div key={k} className="flex justify-between text-[10px]"><span className="text-muted-foreground">{k}</span><span>{v}</span></div>
              ))}
              <div className="border-t pt-1.5 mt-1 flex justify-between text-xs font-semibold">
                <span>Total</span><span className="text-primary">RM {order.total.toFixed(2)}</span>
              </div>
              <Badge variant="secondary" className="w-full justify-center mt-1 text-[10px] h-5">
                {order.paymentStatus === "confirmed" ? `Paid via ${order.payment}` : order.paymentStatus === "failed" ? "Payment failed" : "Awaiting payment"}
              </Badge>
            </div>
          </Card>

          <DemoBar><DemoToggle label="Simulate connection loss" on={!netUser} onChange={(v) => setNet("student", !v)} /></DemoBar>
        </div>
      </div>
    </div>
  );
}
