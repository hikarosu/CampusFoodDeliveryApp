import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "../../components/ui/alert-dialog";
import { Clock, MapPin, Package, Eye, Info, CreditCard } from "lucide-react";
import { StatusBadge, Notice } from "../../components/proto";
import { useStore, Order, statusInfo, isActive, canCancel, cancelOrder, REFUND_NOTE, payExistingOrder } from "../../data/store";

export default function StudentOrders() {
  const all = useStore((s) => s.orders).filter((o) => o.mine);
  const navigate = useNavigate();
  const [toCancel, setToCancel] = useState<string | null>(null);
  const cancelTarget = all.find((o) => o.id === toCancel);
  const refundText = (o?: Order) => (o?.paymentStatus === "confirmed" ? REFUND_NOTE : "You have not been charged for this order.");
  const active = all.filter(isActive);
  const history = all.filter((o) => !isActive(o));

  const summary = (o: Order) => o.items.map((i) => `${i.name} ×${i.qty}`).join(", ");

  const OrderCard = ({ order }: { order: Order }) => {
    const info = statusInfo(order);
    return (
      <Card className="p-3 hover:shadow-sm transition-all">
        <div className="flex items-start justify-between mb-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
              <span className="text-xs font-bold">{order.id}</span>
              <StatusBadge order={order} />
              {order.runnerDelayed && !order.runner && isActive(order) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-950"><Clock className="h-2.5 w-2.5" />Waiting for Runner</span>
              )}
              {order.status === "created" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-950"><Clock className="h-2.5 w-2.5" />{order.paymentStatus === "failed" ? "Payment Failed" : "Payment Pending"}</span>
              )}
            </div>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground flex-wrap">
              <span className="flex items-center gap-0.5"><MapPin className="h-2.5 w-2.5" />{order.vendor}</span>
              <span className="flex items-center gap-0.5"><Clock className="h-2.5 w-2.5" />{order.date}</span>
            </div>
          </div>
          <span className="text-sm font-bold text-primary flex-shrink-0 ml-2">RM {order.total.toFixed(2)}</span>
        </div>

        <div className="bg-muted/40 rounded-lg px-2.5 py-1.5 mb-2">
          <p className="text-[10px] text-muted-foreground">{summary(order)}</p>
          <p className="text-[10px] font-semibold mt-1 text-foreground">{info.sub}</p>
        </div>

        {order.runnerDelayed && !order.runner && isActive(order) && (
          <div className="mb-2"><Notice tone="warn">No Runner is available at the moment. Your delivery request is in the waiting queue.</Notice></div>
        )}
        {canCancel(order) && (
          <div className="mb-2"><Notice tone="info">{refundText(order)}</Notice></div>
        )}

        <div className="flex items-center justify-between gap-2">
          <Link to={`/student/tracking?order=${order.id}`}>
            <Button variant="outline" size="sm" className="h-7 text-xs px-2"><Eye className="h-3 w-3 mr-1" />View Order</Button>
          </Link>
          <div className="flex gap-1.5">
            {order.status === "created" && (
              <Button size="sm" className="bg-primary h-7 text-xs px-3" onClick={() => { if (payExistingOrder(order.id)) navigate("/student/payment/confirm"); }}>
                <CreditCard className="h-3 w-3 mr-1" />Pay Now
              </Button>
            )}
            {canCancel(order) && (
              <Button variant="outline" size="sm" className="h-7 text-xs px-3 text-destructive border-destructive/30 hover:bg-destructive/5"
                onClick={() => setToCancel(order.id)}>Cancel Order</Button>
            )}
            {order.status === "delivered" && (
              <Link to="/student/menu"><Button size="sm" className="bg-primary h-7 text-xs px-3">Reorder</Button></Link>
            )}
          </div>
        </div>
        {order.status === "received" && (
          <p className="text-[10px] text-muted-foreground mt-2 flex items-center gap-1"><Info className="h-3 w-3" />Cancellation is no longer available once the order is received.</p>
        )}
      </Card>
    );
  };

  const Empty = ({ title, sub }: { title: string; sub: string }) => (
    <Card className="p-6 text-center">
      <Package className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
      <p className="text-sm font-semibold mb-1">{title}</p>
      <p className="text-xs text-muted-foreground mb-3">{sub}</p>
      <Link to="/student/menu"><Button className="bg-primary h-8 text-xs">Browse Cafes</Button></Link>
    </Card>
  );

  return (
    <div className="p-3 space-y-3">
      <div>
        <h1>My Orders</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Track and manage your orders</p>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="bg-muted/50 h-8">
          <TabsTrigger value="all" className="text-xs h-7">All Orders</TabsTrigger>
          <TabsTrigger value="active" className="text-xs h-7">Active</TabsTrigger>
          <TabsTrigger value="history" className="text-xs h-7">History</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-3 space-y-2">{all.map((o) => <OrderCard key={o.id} order={o} />)}</TabsContent>
        <TabsContent value="active" className="mt-3 space-y-2">
          {active.length ? active.map((o) => <OrderCard key={o.id} order={o} />) : <Empty title="No Active Orders" sub="No orders in progress" />}
        </TabsContent>
        <TabsContent value="history" className="mt-3 space-y-2">
          {history.length ? history.map((o) => <OrderCard key={o.id} order={o} />) : <Empty title="No Past Orders" sub="Delivered and cancelled orders appear here" />}
        </TabsContent>
      </Tabs>

      <AlertDialog open={!!toCancel} onOpenChange={(o) => !o && setToCancel(null)}>
        <AlertDialogContent className="max-w-[320px] sm:max-w-[340px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-sm">Cancel this order?</AlertDialogTitle>
            <AlertDialogDescription className="text-xs">Are you sure you want to cancel your order?</AlertDialogDescription>
            <p className="text-[10px] text-muted-foreground">{refundText(cancelTarget)}</p>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row gap-2">
            <AlertDialogCancel className="flex-1 h-8 text-xs mt-0">Keep Order</AlertDialogCancel>
            <AlertDialogAction className="flex-1 h-8 text-xs bg-destructive hover:bg-destructive/90"
              onClick={async () => { const ok = toCancel ? await cancelOrder(toCancel) : false; if (ok) toast.success("Order cancelled"); setToCancel(null); }}>
              Cancel Order
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
