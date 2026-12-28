import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../../components/ui/alert-dialog";
import { DemoBar, DemoToggle, Notice } from "../../components/proto";
import { useStore, setNet, setGps, confirmPickup, markDelivered, RUNNER_NAME } from "../../data/store";
import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { MapPin, Phone, MessageCircle, CheckCircle, Navigation as NavIcon, Zap, WifiOff, Package } from "lucide-react";

// ── Campus map data ─────────────────────────────────────────
// Runner route: Dewan Besar → west along main road → DPP Anjung Murni (pickup)
const DELIVER_ROUTE = [
  { x: 113, y: 300 },
  { x: 198, y: 300 },
  { x: 198, y: 240 },
  { x: 504, y: 240 },
  { x: 504, y: 300 },
];
const RUNNER_ROUTE = [
  { x: 700, y: 300 },   // Dewan Besar (rider start)
  { x: 700, y: 240 },   // north to main E-W road
  { x: 198, y: 240 },   // west along main E-W road
  { x: 198, y: 300 },   // south on west road
  { x: 113, y: 300 },   // DPP Anjung Murni (pickup)
];

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }

function getRiderPos(t: number, route: { x: number; y: number }[]) {
  const n = route.length - 1;
  const seg = Math.min(Math.floor(t * n), n - 1);
  const segT = t * n - seg;
  return {
    x: lerp(route[seg].x, route[seg + 1].x, segT),
    y: lerp(route[seg].y, route[seg + 1].y, segT),
  };
}

function buildPath(t: number, route: { x: number; y: number }[], full = false) {
  if (full) return route.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const n = route.length - 1;
  const seg = Math.min(Math.floor(t * n), n - 1);
  const segT = t * n - seg;
  let d = `M${route[0].x},${route[0].y}`;
  for (let i = 1; i <= seg; i++) d += ` L${route[i].x},${route[i].y}`;
  if (seg < n) {
    d += ` L${lerp(route[seg].x, route[seg + 1].x, segT)},${lerp(route[seg].y, route[seg + 1].y, segT)}`;
  }
  return d;
}

// ── Campus SVG map ──────────────────────────────────────────
function NavigationMap({
  progress,
  route,
  pulse,
  phase,
}: {
  progress: number;
  route: typeof RUNNER_ROUTE;
  pulse: boolean;
  phase: "pickup" | "deliver";
}) {
  const rider = getRiderPos(progress, route);
  const dest = route[route.length - 1]; // DPP = pickup for runner
  const start = route[0]; // Dewan Besar = runner start

  // Current instruction based on progress
  const instructions = phase === "pickup" ? [
    { until: 0.22, text: "Head north – turn left at main road", dist: "200m" },
    { until: 0.75, text: "Continue west on Jalan Utama", dist: "600m" },
    { until: 0.9, text: "Turn left on Jalan Kolej Barat", dist: "90m" },
    { until: 1.0, text: "DPP Anjung Murni on your left", dist: "Arriving" },
  ] : [
    { until: 0.2, text: "Head north to the main road", dist: "60m" },
    { until: 0.8, text: "Continue east on Jalan Utama", dist: "400m" },
    { until: 0.9, text: "Turn right toward Kolej Kelima", dist: "60m" },
    { until: 1.0, text: "Kolej Kelima Block C ahead", dist: "Arriving" },
  ];
  const instr = instructions.find((i) => progress <= i.until) ?? instructions[instructions.length - 1];

  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 800 480"
      preserveAspectRatio="xMidYMid meet"
      style={{ display: "block" }}
    >
      {/* Background */}
      <rect width="800" height="480" fill="#d4edda" />
      <rect width="800" height="480" fill="url(#navGrad)" opacity="0.4" />
      <defs>
        <linearGradient id="navGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e8f5e9" />
          <stop offset="100%" stopColor="#c8e6c9" />
        </linearGradient>
      </defs>

      {/* Green patches */}
      <rect x="218" y="30" width="162" height="72" rx="8" fill="#c8e6c9" opacity="0.5" />
      <rect x="608" y="30" width="182" height="72" rx="8" fill="#c8e6c9" opacity="0.45" />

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

      {/* Roads – north E-W */}
      <rect x="0" y="108" width="800" height="16" fill="#ddd0b5" />
      <rect x="0" y="111" width="800" height="10" fill="#ece0c5" />

      {/* Roads – south E-W */}
      <rect x="0" y="356" width="800" height="16" fill="#ddd0b5" />
      <rect x="0" y="359" width="800" height="10" fill="#ece0c5" />

      {/* Roads – east N-S */}
      <rect x="590" y="0" width="16" height="480" fill="#ddd0b5" />
      <rect x="593" y="0" width="10" height="480" fill="#ece0c5" />

      {/* Buildings */}
      <rect x="48" y="28" width="134" height="74" rx="8" fill="#fff3e0" stroke="#ffa726" strokeWidth="1.5" />
      <text x="115" y="60" textAnchor="middle" fontSize="13" fill="#e65100" fontWeight="700">Fakulti</text>
      <text x="115" y="77" textAnchor="middle" fontSize="11" fill="#f57c00">Kejuruteraan</text>

      <rect x="48" y="130" width="134" height="90" rx="8" fill="#e8eaf6" stroke="#7986cb" strokeWidth="1.5" />
      <text x="115" y="175" textAnchor="middle" fontSize="13" fill="#283593" fontWeight="700">Pusat Kesihatan</text>
      <text x="115" y="192" textAnchor="middle" fontSize="10" fill="#3949ab">UPM</text>

      <rect x="218" y="130" width="162" height="90" rx="8" fill="#fff8e1" stroke="#ffca28" strokeWidth="2" />
      <text x="299" y="167" textAnchor="middle" fontSize="12" fill="#e65100" fontWeight="700">Perpustakaan</text>
      <text x="299" y="183" textAnchor="middle" fontSize="12" fill="#e65100" fontWeight="700">Sultan Abdul</text>
      <text x="299" y="199" textAnchor="middle" fontSize="11" fill="#f57c00">Samad</text>

      <rect x="428" y="28" width="154" height="74" rx="8" fill="#fff3e0" stroke="#ffa726" strokeWidth="1.5" />
      <text x="505" y="60" textAnchor="middle" fontSize="13" fill="#e65100" fontWeight="700">Fakulti Sains</text>
      <text x="505" y="77" textAnchor="middle" fontSize="11" fill="#f57c00">& Teknologi</text>

      <rect x="428" y="130" width="154" height="90" rx="8" fill="#e3f2fd" stroke="#42a5f5" strokeWidth="1.5" />
      <text x="505" y="175" textAnchor="middle" fontSize="13" fill="#0d47a1" fontWeight="700">Pejabat Pengurusan</text>
      <text x="505" y="192" textAnchor="middle" fontSize="10" fill="#1565c0">UPM</text>

      {/* DPP Anjung Murni – highlighted as DESTINATION for runner */}
      <rect x="48" y="258" width="130" height="84" rx="8" fill="#fce8ec" stroke="#f06292" strokeWidth="3" />
      <text x="113" y="292" textAnchor="middle" fontSize="13" fill="#880e4f" fontWeight="700">DPP Anjung</text>
      <text x="113" y="309" textAnchor="middle" fontSize="13" fill="#880e4f" fontWeight="700">Murni</text>
      <text x="113" y="325" textAnchor="middle" fontSize="10" fill="#c2185b">Pickup Point</text>

      <rect x="428" y="258" width="154" height="84" rx="8" fill="#e8f5e9" stroke="#43a047" strokeWidth="1.5" />
      <text x="505" y="300" textAnchor="middle" fontSize="13" fill="#1b5e20" fontWeight="700">Kolej Kelima</text>
      <text x="505" y="317" textAnchor="middle" fontSize="10" fill="#2e7d32">Block C</text>

      {/* Dewan Besar – runner start */}
      <rect x="618" y="258" width="164" height="84" rx="8" fill="#f3e5f5" stroke="#ab47bc" strokeWidth="1.5" />
      <text x="700" y="300" textAnchor="middle" fontSize="13" fill="#4a148c" fontWeight="700">Dewan Besar</text>
      <text x="700" y="317" textAnchor="middle" fontSize="10" fill="#6a1b9a">UPM</text>

      <rect x="618" y="372" width="164" height="88" rx="8" fill="#f1f8e9" stroke="#7cb342" strokeWidth="1.5" />
      <text x="700" y="412" textAnchor="middle" fontSize="13" fill="#33691e" fontWeight="700">Kompleks</text>
      <text x="700" y="429" textAnchor="middle" fontSize="11" fill="#558b2f">Sukan UPM</text>

      {/* ── Route lines ── */}
      <path
        d={buildPath(1, route, true)}
        stroke="rgba(155,35,53,0.2)"
        strokeWidth="4"
        strokeDasharray="10 6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={buildPath(progress, route)}
        stroke="#9B2335"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Start pin */}
      <circle cx={start.x} cy={start.y} r="12" fill="#9B2335" stroke="white" strokeWidth="2" />
      <text x={start.x} y={start.y + 5} textAnchor="middle" fontSize="12" fill="white" fontWeight="800">{phase === "pickup" ? "S" : "P"}</text>

      {/* Destination – pulsing */}
      <g
        style={{
          transformBox: "fill-box",
          transformOrigin: "center",
          transform: pulse ? "scale(2.2)" : "scale(1)",
          opacity: pulse ? 0 : 0.6,
          transition: "transform 1s ease-out, opacity 1s ease-out",
        }}
      >
        <circle cx={dest.x} cy={dest.y} r="16" fill="none" stroke="#C9982A" strokeWidth="2.5" />
      </g>
      <circle cx={dest.x} cy={dest.y} r="14" fill="#C9982A" stroke="white" strokeWidth="2.5" />
      <text x={dest.x} y={dest.y + 5} textAnchor="middle" fontSize="13" fill="white" fontWeight="900">{phase === "pickup" ? "P" : "D"}</text>

      {/* Rider */}
      <circle cx={rider.x} cy={rider.y} r="18" fill="#9B2335" stroke="white" strokeWidth="3" />
      <text x={rider.x} y={rider.y + 6} textAnchor="middle" fontSize="16">🛵</text>

      {/* Navigation instruction banner */}
      <rect x="20" y="16" width="480" height="70" rx="12" fill="rgba(155,35,53,0.92)" />
      <NavIcon x="38" y="30" width="36" height="36" color="white" />
      <text x="86" y="45" fontSize="14" fill="white" fontWeight="700">{instr.text}</text>
      <text x="86" y="66" fontSize="12" fill="rgba(255,255,255,0.75)">{instr.dist}</text>
    </svg>
  );
}

// ── Main page ───────────────────────────────────────────────
export default function RunnerNavigation() {
  const [params] = useSearchParams();
  const mine = useStore((s) => s.orders).filter((o) => o.runner === RUNNER_NAME);
  const netOn = useStore((s) => s.net.runner);
  const gpsOn = useStore((s) => s.gpsOn);
  const order = mine.find((o) => o.id === params.get("order")) ?? mine.find((o) => o.status !== "delivered" && o.status !== "cancelled");
  const [pulse, setPulse] = useState(false);
  const [confirmDone, setConfirmDone] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setPulse((p) => !p), 1000);
    return () => clearInterval(t);
  }, []);

  if (!order) {
    return (
      <div className="p-3">
        <h1 className="mb-3">Active Delivery</h1>
        <Card className="p-6 text-center">
          <Package className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm font-semibold mb-1">No active delivery</p>
          <p className="text-xs text-muted-foreground mb-3">Accept a delivery request to get started.</p>
          <Link to="/runner/jobs"><Button className="bg-primary h-8 text-xs">Browse Available Jobs</Button></Link>
        </Card>
      </div>
    );
  }

  const st = order.status;
  const delivered = st === "delivered";
  const deliver = st === "transit" || delivered;
  const phase = deliver ? "deliver" : "pickup";
  const progress = delivered ? 0.96 : deliver ? order.truePos : order.pickupPos;
  const etaMin = Math.max(0, Math.round((1 - progress) * 7));
  const atCafe = !deliver && progress >= 0.94;
  const sending = netOn && gpsOn;
  const customerInitials = order.customer.split(" ").map((w) => w[0]).join("").slice(0, 2);
  const canPickup = st === "ready";

  const steps = [
    { label: "Order assigned",               done: true },
    { label: "Navigate to cafe pickup",      done: deliver || atCafe },
    { label: "Confirm food collected",       done: deliver },
    { label: "Navigate to customer",         done: delivered },
    { label: "Mark as delivered",            done: delivered },
  ];

  return (
    <div className="p-3 h-full overflow-y-auto lg:overflow-visible">
      <div className="h-full flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1>Active Delivery</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Order #{order.id}</p>
          </div>
          <Badge className={`text-xs px-2 py-1 flex-shrink-0 ${delivered ? "bg-green-600" : deliver ? "bg-accent text-accent-foreground" : "bg-primary"} text-white`}>
            {delivered ? "Order Delivered" : deliver ? "Order In Transit" : atCafe ? "Arrived at Cafe" : "Heading to Cafe"}
          </Badge>
        </div>

        {!gpsOn && (
          <Notice tone="warn" action={<Button size="sm" className="h-6 text-[10px] px-2 bg-primary" onClick={() => setGps(true)}>Enable GPS</Button>}>
            Location services are disabled. Please enable GPS.
          </Notice>
        )}
        {gpsOn && !netOn && (
          <Notice tone="warn">
            Connection lost. Location updates will sync when reconnected.{order.pendingLoc > 0 && ` (${order.pendingLoc} unsent)`}
          </Notice>
        )}
        {gpsOn && netOn && !delivered && order.pendingLoc > 0 && (
          <Notice tone="info">Reconnecting to location services...</Notice>
        )}
        {sending && deliver && !delivered && <Notice tone="success">Location sharing active.</Notice>}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 flex-1 min-h-0">
          {/* Map */}
          <div className="lg:col-span-2 relative min-h-[280px]">
            <Card className="h-full overflow-hidden">
              <NavigationMap progress={progress} route={deliver ? DELIVER_ROUTE : RUNNER_ROUTE} pulse={pulse} phase={phase} />

              {/* GPS status */}
              <div className="absolute top-[calc(100%-2.75rem)] right-3 lg:top-3 bg-white/95 backdrop-blur-sm rounded-full px-2 py-1 shadow-md flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${sending && order.pendingLoc === 0 ? "bg-green-600 animate-pulse" : "bg-accent"}`} />
                <span className="text-[10px] font-semibold">{!gpsOn ? "GPS Disabled" : !netOn ? "Connection Lost" : order.pendingLoc > 0 ? "Reconnecting" : "GPS Active"}</span>
              </div>

              <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-sm rounded-lg px-2.5 py-1.5 shadow-lg flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-primary" />
                <span className="text-xs font-bold">
                  {delivered ? "Delivered" : progress >= 0.94 ? "Arrived!" : `${deliver ? "Drop-off" : "Pickup"} in ~${etaMin} min`}
                </span>
              </div>

              <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg px-2.5 py-1.5 shadow-md space-y-0.5">
                <div className="flex items-center gap-1.5 text-[10px]">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#C9982A]" />
                  <span className="text-muted-foreground">{deliver ? "D = Customer (Kolej Kelima)" : "P = Pickup (DPP)"}</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-2 lg:overflow-y-auto">
            {delivered ? (
              <Card className="p-4 text-center border-green-600/30 bg-green-600/5">
                <CheckCircle className="h-9 w-9 text-green-600 mx-auto mb-2" />
                <p className="text-sm font-bold">Order Delivered</p>
                <p className="text-xs text-muted-foreground mt-0.5 mb-3">Delivery completed successfully. You earned RM {order.deliveryFee.toFixed(2)}.</p>
                <Link to="/runner/jobs"><Button className="w-full bg-primary h-8 text-xs">Back to Available Jobs</Button></Link>
                <Link to="/runner/delivery"><Button variant="outline" className="w-full h-8 text-xs mt-1.5">View Delivery History</Button></Link>
              </Card>
            ) : (
              <>
                <Card className="p-3">
                  <p className="text-xs font-semibold mb-2">Delivery Progress</p>
                  <div className="space-y-1.5">
                    {steps.map((step) => (
                      <div key={step.label} className="flex items-center gap-2">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${step.done ? "bg-green-600" : "bg-muted"}`}>
                          {step.done ? <CheckCircle className="h-3 w-3 text-white" /> : <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40" />}
                        </div>
                        <p className={`text-xs ${step.done ? "font-medium" : "text-muted-foreground"}`}>{step.label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2.5 grid grid-cols-1 gap-1.5 text-[10px]">
                    <div className="flex gap-1.5 p-2 bg-muted/30 rounded-lg"><MapPin className="h-3 w-3 text-[#C9982A] flex-shrink-0 mt-0.5" /><span><b>Pickup:</b> {order.vendor}, {order.pickup}</span></div>
                    <div className="flex gap-1.5 p-2 bg-muted/30 rounded-lg"><MapPin className="h-3 w-3 text-primary flex-shrink-0 mt-0.5" /><span><b>Deliver to:</b> {order.address}</span></div>
                  </div>
                </Card>

                <Card className="p-3">
                  <p className="text-xs font-semibold mb-2">Customer</p>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center font-bold text-primary text-xs">{customerInitials}</div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold">{order.customer}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{order.address}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1 h-8 text-xs"><Phone className="h-3 w-3 mr-1" />Call</Button>
                    <Link to={`/runner/chat?order=${order.id}`} className="flex-1"><Button className="w-full h-8 text-xs bg-primary"><MessageCircle className="h-3 w-3 mr-1" />Chat</Button></Link>
                  </div>
                </Card>

                <Card className="p-3">
                  <p className="text-xs font-semibold mb-1.5">Order Items</p>
                  <div className="space-y-0.5 text-[10px] text-muted-foreground">
                    {order.items.map((i) => <p key={i.name}>• {i.name} ×{i.qty}</p>)}
                  </div>
                  {order.notes && <p className="text-[10px] mt-1">Note: {order.notes}</p>}
                  <div className="mt-2 pt-2 border-t flex justify-between text-xs font-semibold">
                    <span>Your Earnings</span><span className="text-accent">RM {order.deliveryFee.toFixed(2)}</span>
                  </div>
                </Card>

                {deliver ? (
                  <Button className="w-full bg-green-600 hover:bg-green-700 h-10 text-xs font-bold" onClick={() => setConfirmDone(true)}>
                    <CheckCircle className="h-4 w-4 mr-1.5" />Mark as Delivered
                  </Button>
                ) : (
                  <div className="space-y-1">
                    <Button className="w-full bg-green-600 hover:bg-green-700 h-10 text-xs font-bold" disabled={!canPickup} onClick={async () => { if (await confirmPickup(order.id)) toast.success("Pickup confirmed. Proceed to the delivery location."); else toast.error("Pickup could not be confirmed. Please try again."); }}>
                      <CheckCircle className="h-4 w-4 mr-1.5" />Confirm Pickup
                    </Button>
                    {!canPickup && <p className="text-[10px] text-muted-foreground text-center">Waiting for the cafe to mark the order as ready for pickup.</p>}
                  </div>
                )}
              </>
            )}

            <DemoBar>
              <DemoToggle label="Simulate connection loss" on={!netOn} onChange={(v) => setNet("runner", !v)} />
              <DemoToggle label="Location services off" on={!gpsOn} onChange={(v) => setGps(!v)} />
            </DemoBar>
          </div>
        </div>
      </div>
      <AlertDialog open={confirmDone} onOpenChange={setConfirmDone}>
        <AlertDialogContent className="max-w-[320px] sm:max-w-[340px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-sm">Mark as delivered?</AlertDialogTitle>
            <AlertDialogDescription className="text-xs">Confirm that order #{order.id} has been handed to {order.customer}.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row gap-2">
            <AlertDialogCancel className="flex-1 h-8 text-xs mt-0">Not yet</AlertDialogCancel>
            <AlertDialogAction className="flex-1 h-8 text-xs bg-green-600 hover:bg-green-700"
              onClick={async () => { if (await markDelivered(order.id)) toast.success("Delivery completed successfully."); else toast.error("Delivery could not be completed. Please try again."); }}>Confirm</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
