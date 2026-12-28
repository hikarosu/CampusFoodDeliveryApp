import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { ArrowLeft, CreditCard, Landmark, LockKeyhole, MapPin, Minus, Plus, ShoppingBag, Smartphone, Trash2, Wallet } from "lucide-react";
import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { imgUrl } from "../../data/mockData";
import { beginPayment, payExistingOrder, CAFE_NAME, DELIVERY_FEE, isSupportedLocation, money, PayMethod, setCheckout, setFailNextPayment, setInvalidPaymentInfo, setQty, SUPPORTED_LOCATIONS, useStore } from "../../data/store";

const methods = [
  { value: "FPX", Icon: Landmark, label: "FPX Online Banking", description: "All Malaysian banks" },
  { value: "TNG", Icon: Smartphone, label: "Touch 'n Go eWallet", description: "Pay with your TNG balance" },
  { value: "GrabPay", Icon: Wallet, label: "GrabPay", description: "Pay with your GrabPay wallet" },
  { value: "Debit Card", Icon: CreditCard, label: "Debit Card", description: "Entered on PayGate's secure page" },
  { value: "Credit Card", Icon: CreditCard, label: "Credit Card", description: "Entered on PayGate's secure page" },
] as const;

export default function StudentCheckout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isCart = pathname === "/student/cart";
  const menu = useStore((s) => s.menu);
  const cart = useStore((s) => s.cart);
  const form = useStore((s) => s.checkout);
  const attempt = useStore((s) => s.paymentAttempt);
  const failNext = useStore((s) => s.failNextPayment);
  const invalidInfo = useStore((s) => s.invalidPaymentInfo);
  const [submitted, setSubmitted] = useState(false);
  // ?order=ID: choosing a payment method for an existing ORDER CREATED order (Pay Now / Change Payment Method).
  const payId = useSearchParams()[0].get("order");
  const pending = useStore((s) => s.orders.find((o) => o.id === payId && o.mine && o.status === "created"));
  const items = pending
    ? pending.items.map((i, n) => ({ id: -n - 1, name: i.name, price: i.price, quantity: i.qty, available: true, img: "", desc: "", category: "" }))
    : menu.flatMap((item) => cart[item.id] > 0 ? [{ ...item, quantity: cart[item.id] }] : []);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = pending ? pending.total : subtotal + DELIVERY_FEE;
  const locked = attempt?.step === "processing" || attempt?.step === "confirm";
  const methodError = submitted && !form.payment;
  const addressError = !pending && submitted && !isSupportedLocation(form.location.trim());
  const itemError = submitted && items.some((item) => !item.available);

  if (locked) return <Navigate replace to={`/student/payment/${attempt.step}`} />;
  if (payId && !pending) return <Navigate replace to="/student/orders" />;

  async function pay() {
    setSubmitted(true);
    if (!form.payment || (!pending && !isSupportedLocation(form.location.trim())) || !items.length || items.some((item) => !item.available)) {
      document.getElementById(!form.payment ? "method-FPX" : !isSupportedLocation(form.location.trim()) ? "delivery-location" : "summary-title")?.focus();
      return;
    }
    if (pending) {
      if (!payExistingOrder(pending.id, form.payment)) return;
    } else {
      try {
        const created = await beginPayment();
        if (!created) return;
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not create the order. Is the backend running?");
        return;
      }
    }
    navigate("/student/payment/confirm");
  }

  const payButton = <Button className="h-11 text-sm font-bold" onClick={pay} disabled={locked}>Pay {money(total)}</Button>;

  return (
    <div className={`mx-auto max-w-6xl p-4 md:p-6 ${!isCart && items.length ? "pb-28 md:pb-28 lg:pb-6" : ""}`}>
      <div className="mb-4 flex items-center gap-3 md:mb-6">
        <Button asChild variant="outline" className="size-11 shrink-0 bg-white p-0">
          <Link to={pending ? "/student/orders" : isCart ? "/student/menu" : "/student/cart"} aria-label={pending ? "Back to My Orders" : isCart ? "Back to Browse" : "Back to cart"}><ArrowLeft /></Link>
        </Button>
        <div>
          <p className="text-sm font-semibold text-primary">{isCart ? CAFE_NAME : "Manage Payment"}</p>
          <h1>{isCart ? "Your Cart" : "Checkout"}</h1>
        </div>
      </div>
      {!items.length ? (
        <Card className="items-center gap-4 p-6 text-center">
          <ShoppingBag className="size-8 text-primary" />
          <h2>Your cart is empty</h2>
          <p className="text-sm text-muted-foreground">Choose something from the menu to get started.</p>
          <Button asChild className="h-11"><Link to="/student/menu">Browse Menu</Link></Button>
        </Card>
      ) : (
        <div className={`grid gap-4 md:gap-6 ${isCart ? "max-w-2xl" : "lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-start"}`}>
          {!isCart && (
            <Card className="gap-4 p-4 md:gap-6 md:p-6 lg:col-start-1">
              <h2 className="flex items-center gap-2"><MapPin className="size-5 text-primary" />Delivery Address</h2>
              <div className="grid gap-2 text-sm">
                <label htmlFor="delivery-location" className="font-semibold">Delivery Location</label>
                <Input id="delivery-location" className={`h-11 text-sm ${addressError ? "border-red-400 focus-visible:ring-red-300" : ""}`} value={pending ? pending.address : form.location} disabled={!!pending} list="upm-locations" required
                  aria-invalid={addressError} aria-describedby="delivery-help"
                  onChange={(e) => setCheckout({ location: e.target.value })} placeholder="E.g., Kolej Kelima, Block C" />
                <datalist id="upm-locations">{SUPPORTED_LOCATIONS.map((location) => <option key={location} value={location} />)}</datalist>
                <p id="delivery-help" role={addressError ? "alert" : undefined} className={addressError ? "font-semibold text-destructive" : "text-muted-foreground"}>
                  {addressError ? (form.location.trim() ? "Invalid Delivery Location. Please enter a valid UPM campus location." : "Delivery location is required. Please enter a valid UPM campus location.") : "Universiti Putra Malaysia campus only"}
                </p>
              </div>
              <div className="grid gap-2 text-sm">
                <label htmlFor="delivery-notes" className="font-semibold">Delivery Notes (Optional)</label>
                <Input id="delivery-notes" className="h-11 text-sm" value={pending ? pending.notes : form.notes} disabled={!!pending} onChange={(e) => setCheckout({ notes: e.target.value })} placeholder="E.g., Leave at the side gate" />
              </div>
            </Card>
          )}

          <Card className={`gap-4 p-4 md:gap-6 md:p-6 ${isCart ? "" : "lg:sticky lg:top-6 lg:col-start-2 lg:row-start-1 lg:row-span-3"}`}>
            <div>
              <h2 id="summary-title" tabIndex={-1} className="flex items-center gap-2"><ShoppingBag className="size-5 text-primary" />Order Summary</h2>
              <p className="mt-1 text-sm text-muted-foreground">{CAFE_NAME}</p>
            </div>
            <ul className="divide-y text-sm">
              {items.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 first:pt-0 last:pb-0">
                  <div className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted text-primary">
                    <ShoppingBag className="size-5" aria-hidden="true" />
                    <img src={imgUrl(item.img, 88, 88)} alt="" className="absolute inset-0 size-full object-cover" onError={(e) => { e.currentTarget.hidden = true; }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-muted-foreground">{money(item.price)} × {item.quantity}</p>
                    {!item.available && <p className="font-semibold text-destructive">Unavailable</p>}
                  </div>
                  <div className="ml-auto flex items-center gap-1">
                    <Button variant="outline" className="size-11 p-0" aria-label={`Decrease ${item.name} quantity`} disabled={locked || !!pending || item.quantity <= 1} onClick={() => setQty(item.id, item.quantity - 1)}><Minus /></Button>
                    <Button variant="outline" className="size-11 p-0" aria-label={`Increase ${item.name} quantity`} disabled={locked || !!pending || !item.available} onClick={() => setQty(item.id, item.quantity + 1)}><Plus /></Button>
                    <Button variant="ghost" className="size-11 p-0 text-destructive" aria-label={`Remove ${item.name}`} disabled={locked || !!pending} onClick={() => setQty(item.id, 0)}><Trash2 /></Button>
                  </div>
                </li>
              ))}
            </ul>
            {itemError && <p role="alert" className="text-sm font-semibold text-destructive">Remove unavailable items before paying.</p>}
            <dl className="space-y-2 border-t pt-4 text-sm">
              <div className="flex justify-between gap-3"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
              <div className="flex justify-between gap-3"><dt>Delivery Fee</dt><dd>{money(DELIVERY_FEE)}</dd></div>
              <div className="flex justify-between gap-3 border-t pt-3 text-base font-bold text-primary"><dt>Total</dt><dd>{money(total)}</dd></div>
            </dl>
            {isCart ? <Button asChild className="h-11"><Link to="/student/checkout">Continue to Checkout</Link></Button> : <div className="hidden lg:grid">{payButton}</div>}
          </Card>

          {!isCart && (
            <>
              <Card className={`gap-4 p-4 md:p-6 lg:col-start-1 ${methodError ? "border-destructive ring-1 ring-destructive" : ""}`}>
                <fieldset className="min-w-0" aria-describedby={methodError ? "method-error" : undefined}>
                  <legend className="mb-4">
                    <span className="flex items-center gap-2 text-lg font-bold"><Wallet className="size-5 text-primary" />Payment Method</span>
                  </legend>
                  <div className="grid gap-3">
                    {methods.map(({ value, Icon, label, description }) => (
                      <label key={value} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm ${form.payment === value ? "border-primary bg-primary/5" : "border-primary/25"}`}>
                        <input id={`method-${value}`} type="radio" name="payment-method" checked={form.payment === value} aria-invalid={methodError}
                          onChange={() => setCheckout({ payment: value as PayMethod })} className="size-5 shrink-0 accent-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary" />
                        <Icon className="size-5 shrink-0 text-primary" />
                        <span><span className="block font-semibold">{label}</span><span className="text-muted-foreground">{description}</span></span>
                      </label>
                    ))}
                  </div>
                  {methodError && <p id="method-error" role="alert" className="mt-3 text-sm font-semibold text-destructive">Please select a payment method</p>}
                </fieldset>
                <p className="flex items-center gap-2 text-sm text-muted-foreground"><LockKeyhole className="size-4 text-primary" />Secured by PayGate. Card numbers and PINs are never stored by PutraGo.</p>
              </Card>
              <div className="rounded-xl border border-dashed border-primary/40 bg-accent/10 px-4 py-3 text-sm lg:col-start-1">
                <p className="font-bold text-primary">Prototype test controls</p>
                <div className="flex flex-wrap gap-x-5">
                  {([
                    ["Next payment fails", failNext, setFailNextPayment],
                    ["Invalid payment info", invalidInfo, setInvalidPaymentInfo],
                  ] as const).map(([label, checked, change]) => (
                    <label key={label} className="flex min-h-11 cursor-pointer items-center gap-2">
                      <input type="checkbox" role="switch" checked={checked} onChange={(e) => change(e.target.checked)} className="size-5 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2" />{label}
                    </label>
                  ))}
                </div>
              </div>
              <div className="fixed inset-x-0 bottom-[calc(65px+env(safe-area-inset-bottom,6px))] z-30 flex items-center justify-between gap-3 border-t bg-white px-4 py-3 shadow-sm md:bottom-0 md:left-[280px] lg:hidden">
                <div className="text-sm">Total <strong className="block text-base text-primary">{money(total)}</strong></div>
                {payButton}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
