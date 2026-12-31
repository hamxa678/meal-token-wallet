import { useState } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Clock, ChefHat, CheckCircle2, Package, Truck, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRestaurantOrders } from "@/hooks/useData";
import { errorMessage, must } from "@/lib/platform";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function OrderManagement() {
  const queryClient = useQueryClient();
  const { data: orders = [] } = useRestaurantOrders();
  const [filter, setFilter] = useState<"all" | "new" | "preparing" | "ready" | "completed" | "cancelled">("all");
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const advance = useMutation({
    mutationFn: async (id: string) => must(supabase.rpc("advance_order", { p_id: id })),
    onSuccess: (status) => toast.success(`Order moved to "${status}"`),
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => queryClient.invalidateQueries(),
  });
  const advanceStatus = (id: string) => advance.mutate(id);

  const cancel = useMutation({
    mutationFn: async (id: string) => must(supabase.rpc("cancel_order", { p_id: id })),
    onSuccess: () => {
      toast.success("Order cancelled and all credit refunded");
      setCancelTarget(null);
    },
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => queryClient.invalidateQueries(),
  });

  const statusConfig: Record<string, { icon: typeof Clock; color: string; bg: string; label: string }> = {
    new: { icon: Clock, color: "text-primary", bg: "bg-primary/10", label: "New" },
    preparing: { icon: ChefHat, color: "text-[hsl(var(--token-pending))]", bg: "bg-[hsl(var(--token-pending))]/10", label: "Preparing" },
    ready: { icon: Package, color: "text-accent", bg: "bg-accent/10", label: "Ready" },
    completed: { icon: CheckCircle2, color: "text-muted-foreground", bg: "bg-secondary", label: "Done" },
    cancelled: { icon: XCircle, color: "text-destructive", bg: "bg-destructive/10", label: "Cancelled" },
  };

  const nextLabel: Record<string, string> = { new: "Start Preparing", preparing: "Mark Ready", ready: "Complete" };

  return (
    <div className="min-h-screen pb-24">
      <ScrollReveal>
        <div className="px-5 pt-14 pb-2">
          <h1 className="font-display text-2xl font-bold tracking-tight">Orders</h1>
          <p className="text-sm text-muted-foreground mt-1">{orders.filter(o => o.status !== "completed" && o.status !== "cancelled").length} active orders</p>
        </div>
      </ScrollReveal>

      {/* Filter tabs */}
      <ScrollReveal delay={60}>
        <div className="px-5 mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {(["all", "new", "preparing", "ready", "completed", "cancelled"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-all active:scale-[0.97] capitalize ${filter === f ? "bg-accent text-accent-foreground" : "bg-secondary text-muted-foreground"}`}>
              {f} {f !== "all" && `(${orders.filter(o => o.status === f).length})`}
            </button>
          ))}
        </div>
      </ScrollReveal>

      {/* Orders */}
      <div className="px-5 mt-4 grid gap-4 md:grid-cols-2">
        {filtered.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">No orders here yet.</p>}
        {filtered.map((order, i) => {
          const cfg = statusConfig[order.status];
          const Icon = cfg.icon;
          return (
            <ScrollReveal key={order.id} delay={80 + i * 40}>
              <div className="h-full rounded-2xl bg-card border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-2">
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

                {/* Buddy Delivery badge */}
                {order.buddyDelivery && (
                  <div className="mt-2 rounded-xl border border-accent/30 bg-accent/10 p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Truck size={14} className="text-accent-foreground" />
                      <span className="text-xs font-semibold text-accent-foreground">Buddy Delivery</span>
                      {order.buddyDelivery.verified && (
                        <span className="flex items-center gap-1 text-[10px] font-medium text-accent-foreground bg-accent/30 px-2 py-0.5 rounded-full ml-auto">
                          <ShieldCheck size={10} /> Verified
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Pickup by: <span className="font-medium text-foreground">{order.buddyDelivery.buddyName}</span>
                    </p>
                    {order.buddyDelivery.deliveryTip && order.buddyDelivery.deliveryTip > 0 && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Delivery tip: <span className="font-medium text-primary">€{order.buddyDelivery.deliveryTip.toFixed(2)}</span>
                      </p>
                    )}

                    {/* Show verification code for restaurant to compare visually */}
                    {!order.buddyDelivery.verified && (
                      <div className="mt-2 rounded-lg bg-background border-2 border-dashed border-primary/30 p-3 text-center">
                        <p className="text-[10px] text-muted-foreground mb-1">Verification Code — compare with buddy's code</p>
                        <p className="font-mono text-xl font-bold tracking-[0.2em] text-primary">{order.buddyDelivery.verificationCode}</p>
                      </div>
                    )}

                    {/* Show code after verified */}
                    {order.buddyDelivery.verified && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Code: <span className="font-mono font-medium text-foreground">{order.buddyDelivery.verificationCode}</span>
                      </p>
                    )}
                  </div>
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

                {order.status !== "completed" && order.status !== "cancelled" && (
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => advanceStatus(order.id)}
                      disabled={advance.isPending || cancel.isPending}
                      className="flex-1 rounded-xl py-2.5 text-xs font-semibold active:scale-[0.97] transition-transform bg-accent text-accent-foreground disabled:opacity-60"
                    >
                      {order.buddyDelivery && order.status === "ready" && !order.buddyDelivery.verified
                        ? "Confirm Code Match & Complete"
                        : nextLabel[order.status]}
                    </button>
                    <button
                      onClick={() => setCancelTarget(order.id)}
                      disabled={advance.isPending || cancel.isPending}
                      aria-label={`Cancel order for ${order.studentName}`}
                      className="rounded-xl border border-destructive/30 px-3 py-2.5 text-xs font-semibold text-destructive active:scale-[0.97] transition-transform disabled:opacity-60"
                    >
                      Cancel
                    </button>
                  </div>
                )}
                {order.status === "cancelled" && (
                  <p className="mt-3 text-xs font-medium text-destructive">Cancelled — all credit refunded.</p>
                )}
              </div>
            </ScrollReveal>
          );
        })}
      </div>

      <AlertDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open && !cancel.isPending) setCancelTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
            <AlertDialogDescription>
              All credit paid for this order will be refunded, including split shares and any delivery tip. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={cancel.isPending}>Keep order</AlertDialogCancel>
            <AlertDialogAction
              disabled={cancel.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(event) => {
                event.preventDefault();
                if (cancelTarget) cancel.mutate(cancelTarget);
              }}
            >
              {cancel.isPending ? "Cancelling…" : "Cancel order & refund"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
