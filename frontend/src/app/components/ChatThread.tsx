import { useEffect, useRef, useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Send, Loader2, Check, AlertCircle } from "lucide-react";
import { ChatMsg, retryMsg, sendMsg } from "../data/store";

/** Shared chat body used by both the UPM User and Runner chat screens. */
export function ChatThread({ orderId, me, messages, quickReplies, disabled }: {
  orderId: string; me: "user" | "runner"; messages: ChatMsg[]; quickReplies?: string[]; disabled?: boolean;
}) {
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages.length]);
  const send = (t = text) => { if (!t.trim() || disabled) return; sendMsg(orderId, me, t); setText(""); };

  return (
    <>
      <div className="flex-1 p-3 overflow-y-auto space-y-2 min-h-0">
        {messages.map((msg) => {
          const mine = msg.from === me;
          return (
            <div key={msg.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className="max-w-[78%]">
                <div className={`rounded-2xl px-3 py-1.5 text-xs ${mine ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"} ${mine && msg.state === "failed" ? "ring-1 ring-destructive" : ""} ${mine && msg.state === "sending" ? "opacity-70" : ""}`}>
                  {msg.text}
                </div>
                <div className={`flex items-center gap-1 mt-0.5 px-1 text-[10px] text-muted-foreground ${mine ? "justify-end" : ""}`}>
                  <span>{msg.time}</span>
                  {mine && msg.state === "sending" && <span className="flex items-center gap-0.5"><Loader2 className="h-2.5 w-2.5 animate-spin" />Sending…</span>}
                  {mine && msg.state === "sent" && <span className="flex items-center gap-0.5"><Check className="h-2.5 w-2.5" />Sent</span>}
                </div>
                {mine && msg.state === "failed" && (
                  <button onClick={() => retryMsg(orderId, msg.id)} className="mt-0.5 ml-auto flex items-center gap-1 text-[10px] font-semibold text-destructive">
                    <AlertCircle className="h-3 w-3" />Delivery Failed. Tap to Retry.
                    <span className="underline">Retry</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
        <div ref={end} />
      </div>

      {quickReplies && (
        <div className="px-3 py-2 border-t border-b bg-muted/20 flex-shrink-0">
          <div className="flex gap-1.5 overflow-x-auto scrollbar-none">
            {quickReplies.map((r) => (
              <Button key={r} variant="outline" size="sm" disabled={disabled} onClick={() => send(r)} className="text-[10px] h-6 px-2 whitespace-nowrap flex-shrink-0">{r}</Button>
            ))}
          </div>
        </div>
      )}

      <div className="p-3 border-t flex-shrink-0">
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <Input value={text} onChange={(e) => setText(e.target.value)} disabled={disabled} placeholder="Type your message..." className="flex-1 h-8 text-xs bg-muted/50" />
          <Button type="submit" disabled={disabled || !text.trim()} className="bg-primary h-8 w-8 p-0 flex-shrink-0" aria-label="Send"><Send className="h-3.5 w-3.5" /></Button>
        </form>
      </div>
    </>
  );
}
