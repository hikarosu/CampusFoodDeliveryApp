import { useEffect, useRef } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import { CheckCircle2, LoaderCircle, LockKeyhole, TriangleAlert, XCircle } from "lucide-react";
import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { leavePayment, money, payExistingOrder, paymentLabel, startPayment, useStore } from "../../data/store";

const titles = {
  confirm: "Confirm Payment",
  processing: "Processing Payment",
  success: "Payment Successful",
  failed: "Transaction Failed",
  invalid: "Invalid Payment Information",
};

export default function StudentPayment() {
  const attempt = useStore((s) => s.paymentAttempt);
  const navigate = useNavigate();
  const { step: routeStep } = useParams();
  const heading = useRef<HTMLHeadingElement>(null);
  const step = attempt?.step;
  useEffect(() => {
    if (step === routeStep) heading.current?.focus();
  }, [step, routeStep]);

const savingOrderIds = useRef(new Set<string>());

useEffect(() => {
  const order = attempt?.order;

  if (attempt?.step !== "success" || !order) {
    return;
  }

  const key = `oracle-saved-${order.id}`;

  if (
    sessionStorage.getItem(key) ||
    savingOrderIds.current.has(order.id)
  ) {
    return;
  }

  savingOrderIds.current.add(order.id);

  const firstItem = order.items[0];

  if (!firstItem) {
    savingOrderIds.current.delete(order.id);
    return;
  }

  fetch("http://localhost:8080/api/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      customerName: order.customer,
      itemName: firstItem.name,
      quantity: firstItem.qty,
      totalAmount: order.total
    })
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error("Order could not be saved");
      }

      return response.json();
    })
    .then((result) => {
      sessionStorage.setItem(key, "true");
      console.log(
        "Saved to Oracle! Order ID:",
        result.orderId
      );
    })
    .catch((error) => {
      savingOrderIds.current.delete(order.id);
      console.error("Database error:", error);
    });
  }, [attempt?.step, attempt?.order]);

  if (!attempt || !step) return <Navigate replace to="/student/checkout" />;
  if (step !== routeStep) return <Navigate replace to={`/student/payment/${step}`} />;

  const { order, paidAt } = attempt;
  const method = paymentLabel(order.payment);
  const paidDate = paidAt ? new Date(paidAt) : null;
  const reference = paidAt ? `TXN-${paidAt.slice(0, 10).replace(/-/g, "")}-${order.id}` : "";
  const Icon = { confirm: LockKeyhole, processing: LoaderCircle, success: CheckCircle2, failed: XCircle, invalid: TriangleAlert }[step];
  const tone = {
    confirm: "bg-primary/10 text-primary",
    processing: "bg-primary/10 text-primary",
    success: "bg-green-100 text-green-800",
    failed: "bg-red-100 text-red-800",
    invalid: "bg-orange-100 text-orange-800",
  }[step];
  const description = {
    confirm: "Review your order before confirming your payment.",
    processing: "Connecting to PayGate… Please do not close or go back",
    success: "The cafe has been notified and will start preparing your order",
    failed: "Your payment could not be completed. You have not been charged.",
    invalid: "Please check your payment details and try again.",
  }[step];
  const rows = step === "confirm" ? [
    ["Order ID", `#${order.id}`], ["Restaurant", order.vendor],
    ["Subtotal", money(order.total - order.deliveryFee)], ["Delivery Fee", money(order.deliveryFee)],
    ["Payment Method", method], ["Total Payable", money(order.total)],
  ] : [
    ["Reference Number", reference], ["Payment Method", method],
    ["Date & Time", paidDate?.toLocaleString("en-MY", { dateStyle: "medium", timeStyle: "short" }) ?? ""],
    ["Amount Paid", money(order.total)],
  ];
  // Leaving a payment screen never completes payment or cancels the order: it stays ORDER CREATED.
  function toOrders() {
    navigate("/student/orders", { replace: true });
    leavePayment();
  }
  function retry() {
    if (payExistingOrder(order.id)) navigate("/student/payment/confirm", { replace: true });
  }
  function changeMethod() {
    navigate(`/student/checkout?order=${order.id}`, { replace: true });
    leavePayment(true);
  }

  return (
    <div className="grid min-h-full place-items-center p-4 md:p-6">
      <Card className="w-full max-w-[560px] gap-4 rounded-2xl p-4 text-center md:gap-6 md:p-6">
        <div className={`mx-auto grid size-14 place-items-center rounded-full ${tone}`}>
          <Icon aria-hidden="true" className={`size-7 ${step === "processing" ? "motion-safe:animate-spin" : ""}`} />
        </div>
        <div className="space-y-2" role={step === "processing" ? "status" : undefined}>
          <h1 ref={heading} tabIndex={-1} className="rounded-md focus-visible:outline-2 focus-visible:outline-primary">{titles[step]}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        {(step === "confirm" || step === "success") && (
          <dl className="space-y-3 rounded-xl bg-muted p-4 text-left text-sm md:p-6">
            {rows.map(([label, value], i) => (
              <div key={label} className={`flex justify-between gap-4 ${i === rows.length - 1 ? "border-t pt-3 text-base font-bold text-primary" : ""}`}>
                <dt>{label}</dt><dd className="min-w-0 break-words text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {step === "processing" && <p className="text-2xl font-bold text-primary">{money(order.total)}</p>}
        {step !== "processing" && (
          <div className="grid gap-3">
            {step === "confirm" && <Button className="h-11" onClick={startPayment}>Confirm Payment</Button>}
            {step === "success" && <>
              <Button asChild className="h-11"><Link to={`/student/tracking?order=${order.id}`}>Track Order</Link></Button>
              <Button asChild variant="outline" className="h-11"><Link to="/student">Back to Home</Link></Button>
            </>}
            {step === "failed" && <>
              <Button className="h-11" onClick={retry}>Retry Payment</Button>
              <Button variant="outline" className="h-11" onClick={changeMethod}>Change Payment Method</Button>
            </>}
            {step === "invalid" && <Button className="h-11" onClick={changeMethod}>Select Payment Method</Button>}
            {step !== "success" && <Button variant={step === "failed" ? "link" : "outline"} className="h-11" onClick={toOrders}>Cancel</Button>}
          </div>
        )}
      </Card>
    </div>
  );
}
