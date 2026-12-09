import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { DollarSign, Download, CreditCard, Clock, XCircle } from "lucide-react";
import { ShieldCheck } from "lucide-react";
import { useStore, CAFE_NAME, cafeOrderId, cafeTransactionId, money, paymentLabel } from "../../data/store";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function VendorPayments() {
  const storeOrders = useStore((st) => st.orders).filter((o) => o.vendor === CAFE_NAME);
  const recentTransactions = storeOrders.map((o) => ({ id: cafeTransactionId(o.id), order: cafeOrderId(o.id), amount: o.total, method: paymentLabel(o.payment), date: o.date, status: o.paymentStatus }));
  const statusLabels = { confirmed: "Successful", awaiting: "Pending", failed: "Failed" };
  const paidOrders = storeOrders.filter((o) => o.paymentStatus === "confirmed" && o.status !== "cancelled");
  const today = paidOrders.filter((o) => /^(Today|Just now)|ago$/.test(o.date)).reduce((total, o) => total + o.total, 0);
  const yesterday = paidOrders.filter((o) => o.date.startsWith("Yesterday")).reduce((total, o) => total + o.total, 0);
  const weeklyData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return { day: date.toLocaleDateString("en-MY", { weekday: "short" }), revenue: index === 6 ? today : index === 5 ? yesterday : 0 };
  });
  const stats = [
    ["Today", money(today)], ["Last 7 days", money(today + yesterday)],
    ["Confirmed revenue", money(paidOrders.reduce((total, o) => total + o.total, 0))],
    ["Pending payments", String(storeOrders.filter((o) => o.paymentStatus === "awaiting" && o.status !== "cancelled").length)],
  ];
  function exportTransactions() {
    const rows = recentTransactions.map((txn) => [txn.id, txn.order, txn.method, txn.date, txn.amount.toFixed(2), statusLabels[txn.status]]);
    const csv = [["Transaction", "Order", "Method", "Date", "Amount (RM)", "Status"], ...rows]
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "putrago-transactions.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-4 p-4 md:space-y-6 md:p-6">

      {/* Header */}
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div>
          <h1>Payments & Revenue</h1>
          <p className="mt-1 text-sm text-muted-foreground">Track your earnings</p>
        </div>
        <Button variant="outline" className="h-11" onClick={exportTransactions}>
          <Download />Export
        </Button>
      </div>

      {/* Revenue stat cards — 2 cols on mobile, 4 on desktop */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
        {stats.map(([label, value]) => (
          <Card key={label} className="border-primary/20 bg-gradient-to-br from-primary/5 to-white p-3 md:p-4">
            <div className="flex items-center gap-2">
              <div className="hidden size-8 shrink-0 place-items-center rounded-full bg-primary/10 sm:grid">
                <DollarSign className="size-4 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-sm leading-tight text-muted-foreground">{label}</p>
                <p className="mt-1 text-base font-bold leading-tight text-primary">{value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Chart */}
      <Card className="gap-4 p-4 md:p-6">
        <h2>Weekly Revenue</h2>
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={weeklyData} margin={{ top: 0, right: 0, left: -24, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(123,28,28,0.08)" />
            <XAxis dataKey="day" stroke="#7D5252" tick={{ fontSize: 12 }} />
            <YAxis stroke="#7D5252" tick={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{ backgroundColor: "#fff", border: "1px solid rgba(123,28,28,0.12)", borderRadius: 8, fontSize: 14 }}
            />
            <Bar dataKey="revenue" fill="#7B1C1C" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Recent Transactions */}
      <div>
        <h2>Recent Transactions</h2>
        <p className="mb-4 mt-1 text-sm text-muted-foreground">Preparation starts only after a payment is confirmed.</p>
        <Card className="overflow-hidden">
          <div className="divide-y">
            {recentTransactions.map((txn) => (
              <div key={txn.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-2 p-4 text-sm md:gap-x-4 md:px-6">
                <div className="col-span-2 flex flex-wrap items-center gap-2">
                  <CreditCard className="size-4 text-primary" />
                  <span className="whitespace-nowrap font-bold">{txn.id}</span>
                  <Badge className={`gap-1 text-sm ${txn.status === "confirmed" ? "bg-green-100 text-green-900" : txn.status === "failed" ? "bg-red-100 text-red-900" : "bg-amber-100 text-amber-950"}`}>
                    {txn.status === "confirmed" ? <ShieldCheck /> : txn.status === "failed" ? <XCircle /> : <Clock />}
                    {statusLabels[txn.status]}
                  </Badge>
                </div>
                <div className="space-y-1 text-muted-foreground">
                  <p>{txn.order} · {txn.method}</p>
                  <p>{txn.date}</p>
                </div>
                <p className="whitespace-nowrap font-bold text-primary">{money(txn.amount)}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

    </div>
  );
}
