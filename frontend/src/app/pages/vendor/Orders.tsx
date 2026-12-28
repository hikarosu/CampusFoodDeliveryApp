import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Clock, User, CheckCircle, XCircle, AlertCircle, ShieldCheck, ChefHat, X } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../../components/ui/alert-dialog";
import { useStore, acceptOrder, rejectOrder, CAFE_NAME, Order, OrderStatus, cafeOrderId, cafeTransactionId, dismissCafePaymentAlert, money, paymentLabel } from "../../data/store";

export default function VendorOrders() {
  const [toReject, setToReject] = useState<string | null>(null);
  const orders = useStore((st) => st.orders).filter((o) => o.vendor === CAFE_NAME);
  const alerts = useStore((st) => st.cafePaymentAlerts);
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState("active");
  const highlight = params.get("order");
  const notification = params.has("notification");
  const highlightedCard = useRef<HTMLDivElement>(null);
  const notificationHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (notification) notificationHeading.current?.focus();
    if (highlight) highlightedCard.current?.focus();
  }, [notification, highlight, tab]);
  const revenue = orders.reduce((total, order) => total + (order.paymentStatus === "confirmed" && order.status !== "cancelled" ? order.total : 0), 0);
  const activeStates: OrderStatus[] = ["created", "received", "preparing", "ready"];
  const active = orders.filter((o) => activeStates.includes(o.status));
  const completed = orders.filter((o) => o.status === "transit" || o.status === "delivered");
  const cancelled = orders.filter((o) => o.status === "cancelled");

  const statusStyle = (status: string) => {
    if (status === "received")  return "bg-accent text-accent-foreground";
    if (status === "preparing") return "bg-primary text-primary-foreground";
    if (status === "ready" || status === "delivered") return "bg-green-600 text-white";
    if (status === "transit")   return "bg-accent text-accent-foreground";
    if (status === "cancelled") return "bg-destructive text-white";
    return "bg-muted text-foreground";
  };
  const LABEL: Record<string, string> = { created: "Order Created", received: "Order Received", preparing: "Preparing", ready: "Ready for Pickup", transit: "Order In Transit", delivered: "Order Delivered", cancelled: "Order Cancelled" };

  const paymentTag = (order: Order) => {
    const [Icon, label, tone] = {
      confirmed: [ShieldCheck, "Payment Confirmed", "bg-green-100 text-green-900"],
      awaiting: [Clock, "Payment Pending", "bg-amber-100 text-amber-950"],
      failed: [XCircle, "Payment Failed", "bg-red-100 text-red-900"],
    }[order.paymentStatus] as [typeof Clock, string, string];
    return <span className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-sm font-bold ${tone}`}><Icon className="size-4" />{label}</span>;
  };

  const renderOrder = (order: Order) => {
    const paid = order.paymentStatus === "confirmed";
    const failed = order.paymentStatus === "failed";
    const highlighted = highlight === order.id;
    return (
      <Card key={order.id} ref={highlighted ? highlightedCard : undefined} tabIndex={highlighted ? -1 : undefined} className={`gap-4 p-4 md:gap-6 md:p-6 ${highlighted ? "ring-2 ring-primary ring-offset-2" : ""}`}>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
            <User className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Link className="inline-flex min-h-11 items-center text-base font-bold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary" to={`/vendor/orders/${order.id}`} aria-label={`Order details for ${cafeOrderId(order.id)}`}>{cafeOrderId(order.id)}</Link>
              <Badge className={`text-sm ${statusStyle(order.status)}`}>{LABEL[order.status]}</Badge>
            </div>
            <p className="text-sm font-semibold">{order.customer}</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><Clock className="size-4" />{order.date}</p>
          </div>
        </div>

        <div className="-mt-2 grid gap-3 text-sm">
          {paymentTag(order)}
          {paid ? (
            <div className="rounded-xl border p-3">
              <h3 className="mb-2 text-sm font-bold">Payment Details</h3>
              <dl className="space-y-2">
                {[["Method", paymentLabel(order.payment)], ["Transaction Ref", cafeTransactionId(order.id)], ["Paid", order.date]].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3"><dt className="text-muted-foreground">{label}</dt><dd className="text-right font-semibold">{value}</dd></div>
                ))}
              </dl>
            </div>
          ) : <p className="text-muted-foreground">{failed ? "Customer has not been charged" : "Waiting for PayGate confirmation"}</p>}
        </div>

        <dl className="space-y-2 text-sm">
          {[["Subtotal", order.total - order.deliveryFee], ["Delivery Fee", order.deliveryFee], ["Total", order.total]].map(([label, value]) => (
            <div key={label} className={`flex justify-between gap-3 ${label === "Total" ? "border-t pt-2 text-base font-bold text-[#7B2323]" : ""}`}><dt>{label}</dt><dd>{money(Number(value))}</dd></div>
          ))}
        </dl>
        <div className="rounded-xl bg-muted/50 p-3 text-sm">
          <h3 className="mb-2 text-sm font-bold">Order Items</h3>
          {order.items.map((i) => <p key={i.name}>• {i.name} ×{i.qty}</p>)}
          {order.notes && <p className="mt-1 text-muted-foreground">Note: {order.notes}</p>}
        </div>

        <div className="flex flex-wrap gap-2">
          {(order.status === "created" || order.status === "received") && (
            <>
              <Button className="h-11 flex-1 bg-[#7B2323] disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100" disabled={!paid || order.status !== "received"} aria-describedby={!paid ? `payment-help-${order.id}` : undefined} onClick={async () => { const ok = await acceptOrder(order.id); if (ok) toast.success(`${cafeOrderId(order.id)} accepted. Now preparing.`); else toast.error("Could not accept this order. Please try again."); }}>
                <CheckCircle />Accept Order
              </Button>
              <Button variant="destructive" className="h-11" onClick={() => setToReject(order.id)}>
                {failed ? "Move to Cancelled" : "Reject"}
              </Button>
            </>
          )}
          {order.status === "preparing" && (
            <Link to="/vendor/prep" className="flex-1">
              <Button className="h-11 w-full">
                <ChefHat className="h-3.5 w-3.5 mr-1.5" />Open Kitchen Prep · {order.prep}%
              </Button>
            </Link>
          )}
          {order.status === "ready" && (
            <Button variant="outline" className="h-11 flex-1" disabled>
              <AlertCircle className="h-3.5 w-3.5 mr-1.5" />Waiting for Pickup
            </Button>
          )}
        </div>
        {!paid && order.status === "created" && (
          <p id={`payment-help-${order.id}`} className="-mt-2 text-sm text-muted-foreground">Order can only be prepared after payment is validated</p>
        )}
      </Card>
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-4 p-4 md:space-y-6 md:p-6">
      {(alerts.length > 0 || notification) && (
        <section aria-label="Payment received notifications" className="space-y-2">
          {notification && <h2 ref={notificationHeading} tabIndex={-1}>Payment Notifications</h2>}
          {notification && !alerts.length && <p className="text-sm text-muted-foreground">No unread payment notifications.</p>}
          {alerts.map((id) => {
            const order = orders.find((entry) => entry.id === id);
            return order && (
              <div key={id} className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-2 text-sm text-green-900">
                <Link to={`/vendor?order=${id}`} onClick={() => setTab(order.status === "cancelled" ? "cancelled" : ["transit", "delivered"].includes(order.status) ? "completed" : "active")} className="flex min-h-11 flex-1 items-center gap-2 rounded-lg px-2 font-semibold hover:underline focus-visible:outline-2">
                  <CheckCircle className="size-5 shrink-0" />Payment received for {cafeOrderId(id)} ({money(order.total)})
                </Link>
                <Button variant="ghost" className="size-11 shrink-0 p-0" aria-label={`Dismiss notification for ${cafeOrderId(id)}`} onClick={() => dismissCafePaymentAlert(id)}><X /></Button>
              </div>
            );
          })}
          {notification && <Button variant="outline" className="h-11" onClick={() => setParams({})}>Back to Orders Dashboard</Button>}
        </section>
      )}

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1>Orders Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage incoming orders</p>
        </div>
        {/* Compact stat pills */}
        <div className="flex gap-2">
          <div className="bg-primary/8 border border-primary/20 rounded-xl px-3 py-1.5 text-center">
            <p className="text-sm text-muted-foreground leading-tight">Orders</p>
            <p className="text-base font-bold text-primary leading-tight">{orders.length}</p>
          </div>
          <div className="bg-accent/8 border border-accent/20 rounded-xl px-3 py-1.5 text-center">
            <p className="text-sm text-muted-foreground leading-tight">Revenue</p>
            <p className="text-base font-bold text-primary leading-tight">{money(revenue)}</p>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <TabsList className="h-auto max-w-full bg-muted/50">
          <TabsTrigger value="active" className="min-h-11 text-sm">
            Active
            <Badge className="bg-primary px-1.5 text-xs">{active.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="completed" className="min-h-11 text-sm">Completed</TabsTrigger>
          <TabsTrigger value="cancelled" className="min-h-11 text-sm">Cancelled</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-4 grid items-start gap-4 data-[state=inactive]:hidden lg:grid-cols-2 lg:gap-6">
          {active.map(renderOrder)}
        </TabsContent>

        <TabsContent value="completed" className="mt-4 grid items-start gap-4 data-[state=inactive]:hidden lg:grid-cols-2 lg:gap-6">
          {completed.length ? completed.map(renderOrder) : (
            <Card className="p-10 text-center">
              <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-3" />
              <h3 className="font-semibold mb-1">All Caught Up!</h3>
              <p className="text-sm text-muted-foreground">No completed orders to show yet</p>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="cancelled" className="mt-4 grid items-start gap-4 data-[state=inactive]:hidden lg:grid-cols-2 lg:gap-6">
          {cancelled.length ? cancelled.map(renderOrder) : (
            <Card className="p-10 text-center">
              <XCircle className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <h3 className="font-semibold mb-1">No Cancelled Orders</h3>
              <p className="text-sm text-muted-foreground">Great job keeping customers happy!</p>
            </Card>
          )}
        </TabsContent>
      </Tabs>
      <AlertDialog open={!!toReject} onOpenChange={(o) => !o && setToReject(null)}>
        <AlertDialogContent className="max-w-[320px] sm:max-w-[340px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base">{orders.find((o) => o.id === toReject)?.paymentStatus === "failed" ? "Move this order to Cancelled?" : "Reject this order?"}</AlertDialogTitle>
            <AlertDialogDescription className="text-sm">The order will be moved to the Cancelled tab.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row gap-2">
            <AlertDialogCancel className="mt-0 h-11 flex-1">Keep Order</AlertDialogCancel>
            <AlertDialogAction className="h-11 flex-1 bg-destructive hover:bg-destructive/90"
              onClick={async () => { if (toReject) { const ok = await rejectOrder(toReject); if (ok) toast("Order moved to Cancelled"); else toast.error("Could not reject this order."); } setToReject(null); }}>Cancel Order</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
