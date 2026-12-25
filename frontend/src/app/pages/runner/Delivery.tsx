import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Package, CheckCircle, Clock, DollarSign, Calendar } from "lucide-react";
import { Link } from "react-router";
import { useStore, useRunnerActive, RUNNER_NAME } from "../../data/store";

export default function RunnerDelivery() {
  const activeOrders = useRunnerActive();
  const deliveredNow = useStore((s) => s.orders).filter((o) => o.runner === RUNNER_NAME && o.status === "delivered");
  const activeDeliveries = activeOrders.map((o) => ({ id: o.id, vendor: o.vendor, dropoff: o.address.split(",")[0], fee: o.deliveryFee, time: o.status === "transit" ? "Order In Transit" : o.status === "ready" ? "Ready for pickup" : "Heading to cafe" }));
  const completedToday = [
    ...deliveredNow.map((o) => ({ id: o.id, vendor: o.vendor, dropoff: o.address.split(",")[0], fee: o.deliveryFee, time: "Just now" })),
    { id: "ORD-2024-890", vendor: "Café Seri UPM",  dropoff: "Faculty of Science", fee: 4.00,  time: "2:20 PM" },
    { id: "ORD-2024-889", vendor: "Noodle House",   dropoff: "Pusat Kesihatan",     fee: 3.50,  time: "1:55 PM" },
    { id: "ORD-2024-888", vendor: "Warung Pak Ali", dropoff: "Library",             fee: 3.00,  time: "1:30 PM" },
  ];

  const stats = [
    { label: "Active",       value: `${activeDeliveries.length}`, color: "primary",   Icon: Package    },
    { label: "Today",        value: `${completedToday.length}`,   color: "green-600", Icon: CheckCircle },
    { label: "Earned Today", value: `RM ${(10.5 + deliveredNow.length * 3).toFixed(2)}`,                   color: "accent",    Icon: DollarSign  },
    { label: "Avg Time",     value: "14 min",                     color: "chart-3",   Icon: Clock       },
  ];

  return (
    <div className="p-3 space-y-3">
      <div>
        <h1>My Deliveries</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Current and past deliveries</p>
      </div>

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

      <Tabs defaultValue="active" className="w-full">
        <TabsList className="bg-muted/50 h-8">
          <TabsTrigger value="active" className="text-xs h-7">
            Active {activeDeliveries.length > 0 && <Badge className="ml-1 bg-primary text-[9px] px-1 py-0 h-3.5">{activeDeliveries.length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="completed" className="text-xs h-7">Completed Today</TabsTrigger>
          <TabsTrigger value="history" className="text-xs h-7">History</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-3 space-y-2">
          {activeDeliveries.map((d) => (
            <Card key={d.id} className="p-3 bg-gradient-to-r from-primary/5 to-transparent border-l-4 border-l-primary">
              <div className="flex items-start justify-between mb-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold">{d.id}</span>
                    <Badge className="bg-primary text-[10px] px-1.5 py-0 h-4 animate-pulse">Active</Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    <strong>From:</strong> {d.vendor} → <strong>To:</strong> {d.dropoff}
                  </p>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                  <p className="text-sm font-bold text-accent">RM {d.fee.toFixed(2)}</p>
                  <p className="text-[10px] text-muted-foreground">{d.time}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Link to={`/runner/navigation?order=${d.id}`}><Button className="bg-primary h-8 text-xs w-full" size="sm">Continue Delivery</Button></Link>
                <Link to={`/runner/chat?order=${d.id}`}><Button variant="outline" className="h-8 text-xs w-full" size="sm">Contact Customer</Button></Link>
              </div>
            </Card>
          ))}
          {activeDeliveries.length === 0 && (
            <Card className="p-6 text-center">
              <Package className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm font-semibold mb-1">No Active Deliveries</p>
              <Link to="/runner/jobs"><Button className="bg-primary h-8 text-xs mt-2">Browse Available Jobs</Button></Link>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="completed" className="mt-3 space-y-2">
          {completedToday.map((d) => (
            <Card key={d.id} className="p-3 hover:shadow-sm transition-all">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-green-600/10 flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="h-3.5 w-3.5 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold">{d.id}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{d.vendor} → {d.dropoff}</p>
                  <p className="text-[10px] text-muted-foreground">{d.time}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-bold text-accent">RM {d.fee.toFixed(2)}</p>
                  <Badge className="bg-green-600 text-[9px] px-1 py-0 h-3.5">Order Delivered</Badge>
                </div>
              </div>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="history" className="mt-3">
          <Card className="p-3">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">Delivery History</h3>
              <Button variant="outline" size="sm" className="h-7 text-xs px-2">
                <Calendar className="h-3 w-3 mr-1" />Filter
              </Button>
            </div>
            <div className="space-y-1.5">
              {[["Yesterday","8 deliveries","RM 28.50"],["This Week","47 deliveries","RM 189.00"],["This Month","203 deliveries","RM 812.00"]].map(([period, count, earn]) => (
                <div key={period} className="flex items-center justify-between p-2 bg-muted/30 rounded-lg">
                  <div>
                    <p className="text-xs font-medium">{period}</p>
                    <p className="text-[10px] text-muted-foreground">{count}</p>
                  </div>
                  <p className="text-xs font-bold text-accent">{earn}</p>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
