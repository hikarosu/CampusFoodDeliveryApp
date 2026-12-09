import { Link } from "react-router";
import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Package, Navigation, Bell, CheckCheck } from "lucide-react";
import { DemoBar, DemoToggle, Notice } from "../../components/proto";
import { useStore, setNet, markAllRRead } from "../../data/store";

export default function RunnerNotifications() {
  const list = useStore((s) => s.rNotifs);
  const pending = useStore((s) => s.pendingRNotifs.length);
  const online = useStore((s) => s.net.runner);

  return (
    <div className="p-3 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h1>Notifications</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Delivery requests and status updates</p>
        </div>
        <Button variant="outline" size="sm" className="h-7 text-xs px-2" onClick={markAllRRead}>
          <CheckCheck className="h-3 w-3 mr-1" />Mark Read
        </Button>
      </div>

      {!online && (
        <Notice tone="warn">You're offline. {pending > 0 ? `${pending} new notification${pending > 1 ? "s" : ""} will appear` : "New notifications are saved and will appear"} when your connection returns.</Notice>
      )}

      <div className="space-y-2">
        {list.map((n) => (
          <Card key={n.id} className={`p-3 ${!n.read ? "border-l-4 border-l-primary bg-primary/5" : ""}`}>
            <div className="flex items-start gap-2.5">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${n.type === "tracking" ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"}`}>
                {n.type === "tracking" ? <Navigation className="h-3.5 w-3.5" /> : <Package className="h-3.5 w-3.5" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-1">
                  <p className="text-xs font-semibold leading-tight">{n.title}</p>
                  {!n.read && <Badge className="bg-primary text-[9px] px-1 py-0 h-3.5 flex-shrink-0">New</Badge>}
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug">{n.body}</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-[10px] text-muted-foreground">{n.time}</p>
                  {n.orderId && <Link to="/runner/delivery" className="text-[10px] font-semibold text-primary bg-primary/10 rounded px-1.5">#{n.orderId}</Link>}
                </div>
              </div>
            </div>
          </Card>
        ))}
        {list.length === 0 && (
          <Card className="p-6 text-center">
            <Bell className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm font-semibold">No Notifications</p>
          </Card>
        )}
      </div>

      <DemoBar><DemoToggle label="Simulate offline" on={!online} onChange={(v) => setNet("runner", !v)} /></DemoBar>
    </div>
  );
}
