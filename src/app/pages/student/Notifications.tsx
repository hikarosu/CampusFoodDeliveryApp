import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Package, Navigation, Tag, Bell, CheckCheck, Settings } from "lucide-react";
import { Link } from "react-router";
import { DemoBar, DemoToggle, Notice } from "../../components/proto";
import { useStore, markAllRead, markRead, setNet } from "../../data/store";

export default function StudentNotifications() {
  const notifications = useStore((st) => st.notifs);
  const pending = useStore((st) => st.pendingNotifs.length);
  const online = useStore((st) => st.net.student);
  const iconColor = (type: string) =>
    ({
      order:    "bg-primary/10 text-primary",
      tracking: "bg-accent/10 text-accent",
      promo:    "bg-chart-3/10 text-chart-3",
    }[type] ?? "bg-muted text-muted-foreground");

  const Icon = (type: string) =>
    ({
      order:    <Package className="h-3.5 w-3.5" />,
      tracking: <Navigation className="h-3.5 w-3.5" />,
      promo:    <Tag className="h-3.5 w-3.5" />,
    }[type] ?? <Bell className="h-3.5 w-3.5" />);

  return (
    <div className="p-3 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h1>Notifications</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Stay updated with your orders</p>
        </div>
        <div className="flex gap-1.5">
          <Button variant="outline" size="sm" className="h-7 text-xs px-2" onClick={markAllRead}>
            <CheckCheck className="h-3 w-3 mr-1" />Mark Read
          </Button>
          <Button variant="outline" size="icon" className="h-7 w-7">
            <Settings className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {!online && (
        <Notice tone="warn">You're offline. {pending > 0 ? `${pending} new notification${pending > 1 ? "s" : ""} will appear` : "New notifications are saved and will appear"} when your connection returns.</Notice>
      )}

      <div className="space-y-2">
        {notifications.map((n) => (
          <Card
            key={n.id}
            onClick={() => markRead(n.id)}
            className={`p-3 hover:shadow-sm cursor-pointer transition-all ${!n.read ? "border-l-4 border-l-primary bg-primary/5" : ""}`}
          >
            <div className="flex items-start gap-2.5">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${iconColor(n.type)}`}>
                {Icon(n.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-1">
                  <p className="text-xs font-semibold leading-tight">{n.title}</p>
                  {!n.read && (
                    <Badge className="bg-primary text-[9px] px-1 py-0 h-3.5 flex-shrink-0">New</Badge>
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug">{n.body}</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-[10px] text-muted-foreground">{n.time}</p>
                  {n.orderId && (
                    <Link to={`/student/tracking?order=${n.orderId}`} onClick={(e) => e.stopPropagation()}
                      className="text-[10px] font-semibold text-primary bg-primary/10 rounded px-1.5 py-0">#{n.orderId}</Link>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <DemoBar><DemoToggle label="Simulate offline" on={!online} onChange={(v) => setNet("student", !v)} /></DemoBar>

      {notifications.length === 0 && (
        <Card className="p-6 text-center">
          <Bell className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm font-semibold mb-1">No Notifications</p>
          <p className="text-xs text-muted-foreground">You're all caught up!</p>
        </Card>
      )}
    </div>
  );
}
