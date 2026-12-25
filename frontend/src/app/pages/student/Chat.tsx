import { Link, useSearchParams } from "react-router";
import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Avatar } from "../../components/ui/avatar";
import { Phone, MoreVertical, MessageCircle } from "lucide-react";
import { ChatThread } from "../../components/ChatThread";
import { DemoBar, DemoToggle, Notice } from "../../components/proto";
import { useStore, setNet, isActive, RUNNER_NAME } from "../../data/store";

export default function StudentChat() {
  const [params] = useSearchParams();
  const orders = useStore((s) => s.orders).filter((o) => o.mine && o.runner && isActive(o));
  const chats = useStore((s) => s.chats);
  const online = useStore((s) => s.net.student);
  const order = orders.find((o) => o.id === params.get("order")) ?? orders[0];

  // Customers can only chat with the runner assigned to their active delivery order.
  if (!order) {
    return (
      <div className="p-3">
        <Card className="p-6 text-center">
          <MessageCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm font-semibold mb-1">Chat isn't available yet</p>
          <p className="text-xs text-muted-foreground mb-3">You can chat with your runner once one is assigned to an active order.</p>
          <Link to="/student/orders"><Button className="bg-primary h-8 text-xs">View My Orders</Button></Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-3 h-full flex flex-col gap-2">
      <Card className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between p-3 border-b flex-shrink-0">
          <div className="flex items-center gap-2">
            <Avatar className="w-8 h-8 bg-gradient-to-br from-primary/20 to-accent/20 flex-shrink-0">
              <div className="w-full h-full flex items-center justify-center text-primary text-xs font-bold">H</div>
            </Avatar>
            <div>
              <p className="text-xs font-semibold">{RUNNER_NAME}</p>
              <p className="text-[10px] text-muted-foreground">Your Runner · #{order.id}</p>
            </div>
          </div>
          <div className="flex gap-1">
            <Button variant="outline" size="icon" className="h-7 w-7"><Phone className="h-3 w-3" /></Button>
            <Button variant="outline" size="icon" className="h-7 w-7"><MoreVertical className="h-3 w-3" /></Button>
          </div>
        </div>
        {!online && <div className="px-3 pt-2"><Notice tone="warn">You're offline. Messages may fail to send.</Notice></div>}
        <ChatThread orderId={order.id} me="user" messages={chats[order.id] ?? []} />
      </Card>
      <DemoBar><DemoToggle label="Simulate offline" on={!online} onChange={(v) => setNet("student", !v)} /></DemoBar>
    </div>
  );
}
