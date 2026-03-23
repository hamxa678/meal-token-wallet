import { useState } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Clock, ChefHat, CheckCircle2, Package } from "lucide-react";
import { toast } from "sonner";
import { mockRestaurantOrders } from "@/data/restaurantMock";
import type { RestaurantOrder } from "@/data/restaurantMock";

export default function OrderManagement() {
  const [orders, setOrders] = useState<RestaurantOrder[]>(mockRestaurantOrders);
  const [filter, setFilter] = useState<"all" | "new" | "preparing" | "ready" | "completed">("all");

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const advanceStatus = (id: string) => {
    const next: Record<string, RestaurantOrder["status"]> = { new: "preparing", preparing: "ready", ready: "completed" };
    setOrders(orders.map((o) => {
      if (o.id !== id) return o;
      const nextStatus = next[o.status];
      if (nextStatus) {
        toast.success(`Order moved to "${nextStatus}"`);
        return { ...o, status: nextStatus };
      }
      return o;
    }));
  };

  const statusConfig: Record<string, { icon: typeof Clock; color: string; bg: string; label: string }> = {
    new: { icon: Clock, color: "text-primary", bg: "bg-primary/10", label: "New" },
    preparing: { icon: ChefHat, color: "text-[hsl(var(--token-pending))]", bg: "bg-[hsl(var(--token-pending))]/10", label: "Preparing" },
    ready: { icon: Package, color: "text-accent", bg: "bg-accent/10", label: "Ready" },
    completed: { icon: CheckCircle2, color: "text-muted-foreground", bg: "bg-secondary", label: "Done" },
  };

  const nextLabel: Record<string, string> = { new: "Start Preparing", preparing: "Mark Ready", ready: "Complete" };

  return (
    <div className="min-h-screen pb-24">
      <ScrollReveal>
        <div className="px-5 pt-14 pb-2">
          <h1 className="font-display text-2xl font-bold tracking-tight">Orders</h1>
          <p className="text-sm text-muted-foreground mt-1">{orders.filter(o => o.status !== "completed").length} active orders</p>
        </div>
      </ScrollReveal>

      {/* Filter tabs */}
      <ScrollReveal delay={60}>
        <div className="px-5 mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {(["all", "new", "preparing", "ready", "completed"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-all active:scale-[0.97] capitalize ${filter === f ? "bg-accent text-accent-foreground" : "bg-secondary text-muted-foreground"}`}>
              {f} {f !== "all" && `(${orders.filter(o => o.status === f).length})`}
            </button>
          ))}
        </div>
      </ScrollReveal>

      {/* Orders */}
      <div className="px-5 mt-4 space-y-3">
        {filtered.map((order, i) => {
          const cfg = statusConfig[order.status];
          const Icon = cfg.icon;
          return (
            <ScrollReveal key={order.id} delay={80 + i * 40}>
              <div className="rounded-2xl bg-card border border-border p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                      <Icon size={12} /> {cfg.label}
                    </span>
                    <span className="text-xs text-muted-foreground">{order.time}</span>
                  </div>
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-secondary text-muted-foreground capitalize">{order.paymentMethod}</span>
                </div>

                <p className="text-sm font-semibold">{order.studentName}</p>
                {order.splitWith && (
                  <p className="text-xs text-muted-foreground">Split with: {order.splitWith.join(", ")}</p>
                )}

                <div className="mt-2 space-y-1">
                  {order.items.map((item, j) => (
                    <div key={j} className="flex justify-between text-xs">
                      <span className="text-muted-foreground">{item.qty}× {item.name}</span>
                      <span className="font-medium">€{(item.qty * item.price).toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-sm font-semibold pt-1 border-t border-border mt-1">
                    <span>Total</span>
                    <span>€{order.total.toFixed(2)}</span>
                  </div>
                </div>

                {order.status !== "completed" && (
                  <button onClick={() => advanceStatus(order.id)} className="mt-3 w-full rounded-xl bg-accent py-2.5 text-xs font-semibold text-accent-foreground active:scale-[0.97] transition-transform">
                    {nextLabel[order.status]}
                  </button>
                )}
              </div>
            </ScrollReveal>
          );
        })}
      </div>
    </div>
  );
}
