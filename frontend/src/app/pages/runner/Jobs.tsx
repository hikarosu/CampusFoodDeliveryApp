import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { MapPin, DollarSign, Clock, Navigation, Package, X, Loader2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Notice } from "../../components/proto";
import { useStore, useRunnerJobs, useRunnerActive, acceptJob, declineJob } from "../../data/store";

export default function RunnerJobs() {
  const navigate = useNavigate();
  const jobs = useRunnerJobs();
  const hasActive = useRunnerActive().length > 0;
  const [gone, setGone] = useState(false);
  const runnerQueue = jobs.map((o) => ({ items: o.items, id: o.id, vendor: o.vendor, pickup: o.pickup, dropoff: o.address, distance: o.distance, fee: o.deliveryFee, eta: o.eta }));

  const [accepting, setAccepting] = useState<string | null>(null);
  const onAccept = (id: string) => {
    if (accepting) return; // prevents duplicate acceptance
    setAccepting(id);
    window.setTimeout(async () => {
      const r = await acceptJob(id);
      setAccepting(null);
      if (r === "ok") { toast.success("Delivery request accepted."); navigate(`/runner/navigation?order=${id}`); }
      else setGone(true);
    }, 700);
  };
  return (
    <div className="p-3 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h1>Available Jobs</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Accept delivery requests nearby</p>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-green-600 animate-pulse" />
          <Badge className="bg-green-600 text-xs h-5">Online</Badge>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Available",  value: `${runnerQueue.length}`, Icon: Package,    color: "primary" },
          { label: "Earn Up To", value: `RM ${runnerQueue.reduce((s, j) => s + j.fee, 0).toFixed(2)}`, Icon: DollarSign, color: "accent"  },
          { label: "Avg Dist",   value: runnerQueue.length ? `${(runnerQueue.reduce((s, j) => s + parseFloat(j.distance), 0) / runnerQueue.length).toFixed(1)} km` : "—",                Icon: Navigation, color: "chart-3" },
        ].map(({ label, value, Icon, color }) => (
          <Card key={label} className={`p-2.5 bg-gradient-to-br from-${color}/5 to-transparent border-${color}/20`}>
            <Icon className={`h-4 w-4 text-${color} mb-1`} />
            <p className="text-[10px] text-muted-foreground leading-tight">{label}</p>
            <p className={`text-sm font-bold text-${color} leading-tight`}>{value}</p>
          </Card>
        ))}
      </div>

      {gone && (
        <Notice tone="warn" action={<button onClick={() => setGone(false)} aria-label="Dismiss"><X className="h-3 w-3" /></button>}>
          This delivery request is no longer available.
        </Notice>
      )}

      <div className="space-y-2">
        {runnerQueue.length === 0 && (
          <Card className="p-6 text-center">
            <Package className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm font-semibold mb-1">No delivery requests right now</p>
            <p className="text-xs text-muted-foreground">New requests will appear here when cafes receive paid orders.</p>
          </Card>
        )}
        {runnerQueue.map((job) => (
          <Card key={job.id} className="p-3 hover:shadow-md transition-all border-l-4 border-l-accent">
            <div className="flex items-start justify-between mb-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold">{job.id}</span>
                  <Badge className="bg-accent text-[10px] px-1.5 py-0 h-4">{job.distance}</Badge>
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5">Pickup cafe: {job.vendor}</p>
              </div>
              <div className="text-right flex-shrink-0 ml-2">
                <p className="text-sm font-bold text-accent">RM {job.fee.toFixed(2)}</p>
                <p className="text-[10px] text-muted-foreground">delivery fee</p>
              </div>
            </div>

            <div className="space-y-1 mb-2">
              <div className="flex items-start gap-2 p-2 bg-muted/30 rounded-lg">
                <MapPin className="h-3.5 w-3.5 text-primary flex-shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide leading-tight">Pickup</p>
                  <p className="text-xs font-medium leading-tight">{job.pickup}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 p-2 bg-muted/30 rounded-lg">
                <MapPin className="h-3.5 w-3.5 text-chart-3 flex-shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide leading-tight">Deliver</p>
                  <p className="text-xs font-medium leading-tight">{job.dropoff}</p>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-muted-foreground mb-2"><b>Order:</b> {job.items.map((i) => `${i.name} ×${i.qty}`).join(", ")}</p>

            <div className="flex items-center justify-between">
              <div className="flex gap-3 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />ETA {job.eta}</span>
                <span className="flex items-center gap-1"><Navigation className="h-3 w-3" />{job.distance}</span>
              </div>
              <div className="flex gap-1.5">
                <Button variant="outline" className="h-8 text-xs px-3" size="sm" disabled={!!accepting} onClick={() => { declineJob(job.id); toast("Delivery request declined."); }}>Decline</Button>
                <Button className="bg-primary h-8 text-xs px-3" size="sm" disabled={!!accepting} onClick={() => onAccept(job.id)}>
                  {accepting === job.id ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : <Package className="h-3.5 w-3.5 mr-1" />}{accepting === job.id ? "Accepting…" : "Accept"}
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
