import { Link, useParams } from "react-router";
import { ArrowLeft, ChefHat, MapPin, Navigation, ShieldCheck } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { acceptOrder, CAFE_NAME, money, paymentLabel, useStore } from "../../data/store";

export default function VendorOrderDetails() {
  const { id } = useParams();
  const order = useStore((s) => s.orders.find((o) => o.id === id && o.vendor === CAFE_NAME));
  const paid = order?.paymentStatus === "confirmed";
  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4 md:space-y-6 md:p-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="outline" className="size-11 shrink-0 p-0"><Link to="/vendor" aria-label="Back to orders"><ArrowLeft /></Link></Button>
        <div><p className="text-sm font-semibold text-primary">{order ? `Order #${order.id}` : "Food Cafe"}</p><h1>Order Details</h1></div>
      </div>
      {!order ? <Card className="p-4 text-sm md:p-6">Order not found.</Card> : (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-6">
          <Card className="gap-4 p-4 md:gap-6 md:p-6">
            <h2>Order Items</h2>
            <ul className="divide-y text-sm">
              {order.items.map((item) => <li key={item.name} className="flex justify-between gap-3 py-3"><span>{item.name} ×{item.qty}</span><strong>{money(item.price * item.qty)}</strong></li>)}
            </ul>
            <div className="space-y-2 border-t pt-4 text-sm">
              <h3 className="flex items-center gap-2 font-bold"><MapPin className="size-4 text-primary" />Delivery Location</h3>
              <p>{order.address}</p>
              {order.notes && <p className="text-muted-foreground">{order.notes}</p>}
            </div>
          </Card>
          <Card className="gap-4 p-4 md:gap-6 md:p-6">
            <h2>Payment Details</h2>
            <span className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${paid ? "bg-green-100 text-green-800" : "bg-accent/20 text-foreground"}`}>
              <ShieldCheck className="size-4" />{paid ? "Payment Received" : order.paymentStatus === "failed" ? "Payment Failed" : "Awaiting Payment"}
            </span>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-3"><dt>{paid ? "Amount Paid" : "Amount Due"}</dt><dd className="font-bold text-primary">{money(order.total)}</dd></div>
              <div className="flex justify-between gap-3"><dt>Method</dt><dd className="text-right font-semibold">{paymentLabel(order.payment)}</dd></div>
            </dl>
            <div className="space-y-2 rounded-lg border p-3 text-sm">
              <h3 className="flex items-center gap-2 font-bold"><Navigation className="size-4 text-primary" />Delivery Tracking (read-only)</h3>
              {order.status === "transit" ? (
                <>
                  <p>Runner {order.runner ?? "assigned"} is on the way to {order.address}.</p>
                  <div role="progressbar" aria-label="Delivery progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(order.progress * 100)} className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary" style={{ width: `${Math.round(order.progress * 100)}%` }} /></div>
                  <p className="text-muted-foreground">Last location update: {order.locUpdatedAt ?? "waiting for GPS"}</p>
                </>
              ) : <p className="text-muted-foreground">Live tracking appears once the order is In Transit.</p>}
            </div>
            <p className="rounded-lg bg-accent/15 p-3 text-sm">Order can only be prepared after payment is validated.</p>
            {order.status === "preparing" ? (
              <Button asChild className="h-11"><Link to="/vendor/prep">Open Kitchen Prep</Link></Button>
            ) : (order.status === "created" || order.status === "received") && (
              <Button className="h-11" disabled={!paid || order.status !== "received"} onClick={() => acceptOrder(order.id)}><ChefHat />Start Preparing</Button>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
