import { ReactNode } from "react";
import { Badge } from "./ui/badge";
import { WifiOff, AlertCircle, CheckCircle2, Info } from "lucide-react";
import { Order, statusInfo } from "../data/store";

/** Small labelled strip for prototype-only demo switches (offline, GPS off, payment failure). */
export function DemoBar({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-1.5 flex-wrap rounded-lg border border-dashed border-primary/30 bg-primary/5 px-2 py-1">
      <span className="text-[10px] font-bold text-primary uppercase tracking-wide">Demo</span>
      {children}
    </div>
  );
}
export function DemoToggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!on)} aria-pressed={on}
      className={`text-[10px] font-semibold rounded-full px-2 py-0.5 border transition-colors ${on ? "bg-primary text-primary-foreground border-primary" : "bg-card text-muted-foreground border-border"}`}>
      {label}
    </button>
  );
}

const TONES = {
  success: "bg-green-600/10 text-green-700 border-green-600/25",
  error: "bg-destructive/10 text-destructive border-destructive/25",
  warn: "bg-accent/15 text-[#7a5a12] border-accent/40",
  info: "bg-primary/5 text-primary border-primary/20",
};
/** Inline banner used for validation, offline and result feedback next to the action that caused it. */
export function Notice({ tone = "info", children, action }: { tone?: keyof typeof TONES; children: ReactNode; action?: ReactNode }) {
  const Icon = tone === "success" ? CheckCircle2 : tone === "error" ? AlertCircle : tone === "warn" ? WifiOff : Info;
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex items-start gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] leading-snug ${TONES[tone]}`}>
      <Icon className="h-3.5 w-3.5 flex-shrink-0 mt-px" />
      <div className="flex-1 min-w-0">{children}</div>
      {action}
    </div>
  );
}
export const FieldError = ({ children }: { children?: ReactNode }) =>
  children ? <p role="alert" className="text-[10px] text-destructive mt-1 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{children}</p> : null;

/** Customer-facing lifecycle label (Order Created / Received / In Transit / Delivered / Cancelled). */
export function StatusBadge({ order }: { order: Order }) {
  const { label, tone } = statusInfo(order);
  const cls = tone === "green" ? "bg-green-600" : tone === "red" ? "" : tone === "accent" ? "bg-accent text-accent-foreground" : tone === "muted" ? "" : "bg-primary";
  return <Badge variant={tone === "red" ? "destructive" : tone === "muted" ? "secondary" : "default"} className={`text-[10px] px-1.5 py-0 h-4 ${cls}`}>{label}</Badge>;
}
