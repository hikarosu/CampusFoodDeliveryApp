import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Navigation, Package, DollarSign, Clock, TrendingUp } from "lucide-react";
import { Link } from "react-router";
import { useStore, useRunnerJobs, useRunnerActive, RUNNER_NAME } from "../../data/store";

export default function RunnerDashboard() {
  const jobs = useRunnerJobs();
  const active = useRunnerActive();
  const delivered = useStore((s) => s.orders).filter((o) => o.runner === RUNNER_NAME && o.status === "delivered");
  const stats = [
    { label: "Available",  value: `${jobs.length}`,                                   color: "primary",   Icon: Package    },
    { label: "Active",     value: `${active.length}`,                                 color: "chart-3",   Icon: Navigation },
    { label: "Completed",  value: `${12 + delivered.length}`,                         color: "green-600", Icon: Clock      },
    { label: "Earnings",   value: `RM ${(48 + delivered.length * 3).toFixed(2)}`,     color: "accent",    Icon: DollarSign },
  ];

  const recentDeliveries = [
    ...delivered.map((o) => ({ id: o.id, vendor: o.vendor, amount: o.deliveryFee, time: "Just now" })),
    { id: "ORD-2024-891", vendor: "Warung Pak Ali", amount: 3.00, time: "2:45 PM" },
    { id: "ORD-2024-890", vendor: "Café Seri UPM",  amount: 4.00, time: "2:20 PM" },
    { id: "ORD-2024-889", vendor: "Noodle House",   amount: 3.50, time: "1:55 PM" },
  ].slice(0, 4);

  const weeklyPerf = [
    { label: "Total Deliveries", value: "47",      sub: "+12% from last week", color: "primary" },
    { label: "Total Earnings",   value: "RM 189",  sub: "+8% from last week",  color: "accent"  },
    { label: "Distance",         value: "62.5 km", sub: "Across UPM campus",   color: "chart-3" },
  ];

  return (
    <div className="p-3 space-y-3">
      <div>
        <h1>Welcome back, Haziq!</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Today's delivery summary</p>
      </div>

      <Card className="p-3 bg-gradient-to-br from-green-600/10 to-transparent border-green-600/30">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <div className="w-2 h-2 rounded-full bg-green-600 animate-pulse" />
              <Badge className="bg-green-600 text-xs h-5">Online</Badge>
            </div>
            <p className="text-xs font-semibold">Ready to accept orders!</p>
            <p className="text-[10px] text-muted-foreground">{jobs.length} new request{jobs.length === 1 ? "" : "s"} available{active.length ? ` · ${active.length} active delivery` : ""}</p>
          </div>
          <Link to="/runner/jobs">
            <Button className="bg-primary h-8 px-3 text-xs flex-shrink-0" size="sm">
              <Package className="h-3.5 w-3.5 mr-1" />View Jobs
            </Button>
          </Link>
        </div>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {stats.map(({ label, value, color, Icon }) => (
          <Card key={label} className={`p-2.5 bg-gradient-to-br from-${color}/10 to-transparent border-${color}/20`}>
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <Card className="p-3">
          <h2 className="mb-2">Recent Deliveries</h2>
          <div className="space-y-1.5">
            {recentDeliveries.map((d) => (
              <div key={d.id} className="flex items-center justify-between p-2 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Package className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{d.id}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{d.vendor} · {d.time}</p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                  <p className="text-xs font-bold text-accent">RM {d.amount.toFixed(2)}</p>
                  <Badge className="bg-green-600 text-[9px] px-1 py-0 h-3.5">Order Delivered</Badge>
                </div>
              </div>
            ))}
          </div>
          <Link to="/runner/delivery"><Button variant="outline" className="w-full mt-2 h-7 text-xs">View All History</Button></Link>
        </Card>

        <Card className="p-3">
          <h2 className="mb-2">This Week</h2>
          <div className="space-y-1.5">
            {weeklyPerf.map((p) => (
              <div key={p.label} className={`p-2 bg-gradient-to-r from-${p.color}/5 to-transparent rounded-lg`}>
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[10px] text-muted-foreground">{p.label}</span>
                  <span className={`text-sm font-bold text-${p.color}`}>{p.value}</span>
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3 text-green-600" />
                  <span className="text-[10px] text-green-600">{p.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {[
          { Icon: Package,    label: "Jobs",     color: "primary", to: "/runner/jobs"   },
          { Icon: Navigation, label: "Navigate", color: "accent", to: "/runner/navigation"    },
          { Icon: DollarSign, label: "Earnings", color: "chart-3", to: "/runner/delivery"   },
          { Icon: Clock,      label: "History",  color: "green-600", to: "/runner/delivery" },
        ].map(({ Icon, label, color, to }) => (
          <Link key={label} to={to}>
            <Button variant="outline" className={`h-14 w-full flex flex-col gap-1 border-${color}/20 text-[10px] px-1`}>
              <Icon className={`h-4 w-4 text-${color}`} />
              {label}
            </Button>
          </Link>
        ))}
      </div>
    </div>
  );
}
