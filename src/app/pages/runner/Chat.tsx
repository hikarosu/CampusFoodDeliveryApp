import { Link, useSearchParams } from "react-router";
import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Avatar } from "../../components/ui/avatar";
import { Phone, MoreVertical, MessageCircle } from "lucide-react";
import { ChatThread } from "../../components/ChatThread";
import { DemoBar, DemoToggle, Notice } from "../../components/proto";
import { useStore, setNet, useRunnerActive } from "../../data/store";

export default function RunnerChat() {
  const [params] = useSearchParams();
  const active = useRunnerActive();
  const chats = useStore((s) => s.chats);
  const online = useStore((s) => s.net.runner);
  const order = active.find((o) => o.id === params.get("order")) ?? active[0];
  const quickReplies = ["I'm on my way", "5 minutes away", "I've arrived", "Where are you?"];

  // Runners can only message the customer of their current delivery order.
  if (!order) {
    return (
      <div className="p-3">
        <Card className="p-6 text-center">
          <MessageCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm font-semibold mb-1">No active delivery</p>
          <p className="text-xs text-muted-foreground mb-3">Chat opens when you have an assigned order.</p>
          <Link to="/runner/jobs"><Button className="bg-primary h-8 text-xs">Browse Available Jobs</Button></Link>
        </Card>
      </div>
    );
  }
  const initials = order.customer.split(" ").map((w) => w[0]).join("").slice(0, 2);

  return (
    <div className="p-3 h-full flex flex-col gap-2">
      <Card className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between p-3 border-b flex-shrink-0">
          <div className="flex items-center gap-2">
            <Avatar className="w-8 h-8 bg-gradient-to-br from-primary/20 to-accent/20 flex-shrink-0">
              <div className="w-full h-full flex items-center justify-center text-primary text-xs font-bold">{initials}</div>
            </Avatar>
            <div>
              <p className="text-xs font-semibold">{order.customer}</p>
              <p className="text-[10px] text-muted-foreground">UPM User · #{order.id}</p>
            </div>
          </div>
          <div className="flex gap-1">
            <Button variant="outline" size="icon" className="h-7 w-7"><Phone className="h-3 w-3" /></Button>
            <Button variant="outline" size="icon" className="h-7 w-7"><MoreVertical className="h-3 w-3" /></Button>
          </div>
        </div>
        {!online && <div className="px-3 pt-2"><Notice tone="warn">You're offline. Messages may fail to send.</Notice></div>}
        <ChatThread orderId={order.id} me="runner" messages={chats[order.id] ?? []} quickReplies={quickReplies} />
      </Card>
      <DemoBar><DemoToggle label="Simulate offline" on={!online} onChange={(v) => setNet("runner", !v)} /></DemoBar>
    </div>
  );
}
