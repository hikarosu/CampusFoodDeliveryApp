import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Progress } from "../../components/ui/progress";
import { ChefHat, Clock, CheckCircle, AlertCircle, ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { toast } from "sonner";
import { DemoBar, DemoToggle } from "../../components/proto";
import { useStore, advancePrep, markReady, setNoRunnerDemo, CAFE_NAME } from "../../data/store";

export default function VendorPrep() {
  const noRunner = useStore((s) => s.noRunnerDemo);
  const orders = useStore((s) => s.orders).filter((o) => o.vendor === CAFE_NAME);
  const preparing = orders.filter((o) => o.status === "preparing");
  const ready = orders.filter((o) => o.status === "ready");
  const queue = orders.filter((o) => o.status === "received" && o.paymentStatus === "confirmed");
  const qty = (o: (typeof orders)[number]) => o.items.reduce((s, i) => s + i.qty, 0);

  const stats = [
    { label: "In Kitchen", value: `${preparing.length}`, color: "primary",   Icon: ChefHat    },
    { label: "Ready",      value: `${ready.length}`,     color: "green-600", Icon: CheckCircle },
    { label: "Avg Time",   value: "8 min",               color: "accent",    Icon: Clock      },
    { label: "Queue",      value: `${queue.length}`,     color: "chart-3",   Icon: AlertCircle },
  ];

  return (
    <div className="p-3 space-y-3">
      <div>
        <h1>Kitchen Prep Station</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Accept → Prepare → Update progress → Ready for pickup</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {stats.map(({ label, value, color, Icon }) => (
          <Card key={label} className={`p-2.5 bg-gradient-to-br from-${color}/5 to-transparent border-${color}/20`}>
            <div className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full bg-${color}/10 flex items-center justify-center flex-shrink-0`}>
                <Icon className={`h-3.5 w-3.5 text-${color}`} />
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground leading-tight">{label}</p>
                <p className={`text-sm font-bold text-${color} leading-tight`}>{value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <DemoBar><DemoToggle label="No Runner available (A4 demo)" on={noRunner} onChange={setNoRunnerDemo} /></DemoBar>

      {queue.length > 0 && (
        <Link to="/vendor" className="block">
          <Card className="p-2.5 flex items-center justify-between border-accent/40 bg-accent/10">
            <p className="text-xs"><b>{queue.length} paid order{queue.length > 1 ? "s" : ""}</b> waiting to be accepted</p>
            <span className="text-xs font-bold text-primary flex items-center gap-1">Orders<ArrowRight className="h-3 w-3" /></span>
          </Card>
        </Link>
      )}

      <div>
        <h2 className="mb-2">Currently Preparing</h2>
        <div className="space-y-2">
          {preparing.map((order) => (
            <Card key={order.id} className="p-3 bg-gradient-to-r from-primary/5 to-transparent border-l-4 border-l-primary">
              <div className="flex items-start justify-between mb-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold">{order.id}</span>
                    <Badge className="bg-primary text-[10px] px-1.5 py-0 h-4"><ChefHat className="h-2.5 w-2.5 mr-0.5" />Preparing</Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{order.customer} · {qty(order)} items</p>
                </div>
                <span className="text-xs font-bold text-primary flex-shrink-0 ml-2">{order.prep}%</span>
              </div>
              <Progress value={order.prep} className="h-1.5 mb-1.5" />
              <p className="text-[10px] text-muted-foreground mb-2">
                Customer sees: <span className="font-semibold text-foreground">Order Received · Food is being prepared</span>
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" className="h-8 text-xs" size="sm" disabled={order.prep >= 100} onClick={async () => { if (!(await advancePrep(order.id))) toast.error("Could not update preparation progress."); }}>
                  Update Progress +25%
                </Button>
                <Button className="bg-green-600 hover:bg-green-700 h-8 text-xs" size="sm" disabled={order.prep < 100} onClick={async () => { if (await markReady(order.id)) toast.success("Order marked as ready for pickup."); else toast.error("Order could not be marked as ready."); }}>
                  <CheckCircle className="h-3.5 w-3.5 mr-1" />Mark as Ready for Pickup
                </Button>
              </div>
            </Card>
          ))}
          {preparing.length === 0 && <Card className="p-4 text-center text-xs text-muted-foreground">No orders in preparation. Accept a paid order from the Orders dashboard.</Card>}
        </div>
      </div>

      <div>
        <h2 className="mb-2">Ready for Pickup</h2>
        <div className="space-y-2">
          {ready.map((order) => (
            <Card key={order.id} className="p-3 bg-gradient-to-r from-green-600/5 to-transparent border-l-4 border-l-green-600">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-green-600/10 flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold">{order.id}</span>
                    <Badge className="bg-green-600 text-[10px] px-1.5 py-0 h-4">Ready for Pickup</Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground">{order.customer} · {qty(order)} items · {order.runner ? `runner ${order.runner} assigned` : "waiting for a runner"}</p>
                </div>
              </div>
            </Card>
          ))}
          {ready.length === 0 && <Card className="p-4 text-center text-xs text-muted-foreground">Nothing ready yet.</Card>}
        </div>
      </div>
    </div>
  );
}
