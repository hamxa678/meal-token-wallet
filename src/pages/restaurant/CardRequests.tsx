import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ScrollReveal } from "@/components/ScrollReveal";
import { CheckCircle2, XCircle, Clock, CreditCard, ArrowRightLeft, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useCardRequests, useRestaurantStudents } from "@/hooks/useData";
import { errorMessage, must } from "@/lib/platform";

export default function CardRequests() {
  const queryClient = useQueryClient();
  const { requests } = useCardRequests();
  const { data: students = [] } = useRestaurantStudents();
  const cards = students.filter((c) => c.cardActive);

  const respond = useMutation({
    mutationFn: (v: { id: string; accept: boolean }) => must(supabase.rpc("respond_card_request", { p_id: v.id, p_accept: v.accept })),
    onSuccess: (_d, v) => toast.success(`Request ${v.accept ? "accepted" : "rejected"}`),
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => queryClient.invalidateQueries(),
  });
  const handleAction = (id: string, action: "accepted" | "rejected") => respond.mutate({ id, accept: action === "accepted" });

  const pending = requests.filter((r) => r.status === "pending");
  const resolved = requests.filter((r) => r.status !== "pending");

  const typeConfig: Record<string, { icon: typeof UserPlus; label: string; color: string }> = {
    new_card: { icon: UserPlus, label: "New Card Deposit", color: "text-primary" },
    swap_in: { icon: ArrowRightLeft, label: "Swap In", color: "text-accent" },
    swap_out: { icon: ArrowRightLeft, label: "Swap Out", color: "text-[hsl(var(--token-pending))]" },
  };

  return (
    <div className="min-h-screen pb-24">
      <ScrollReveal>
        <div className="px-5 pt-14 pb-2">
          <h1 className="font-display text-2xl font-bold tracking-tight">Card Requests</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage student card deposits & swaps</p>
        </div>
      </ScrollReveal>

      {/* Current Cards Summary */}
      <ScrollReveal delay={60}>
        <div className="mx-5 mt-3 rounded-2xl bg-card border border-border p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Cards Currently Held</p>
          <p className="text-2xl font-bold">{cards.length}</p>
          <p className="text-xs text-muted-foreground">students · €{students.reduce((s, c) => s + c.creditBalance, 0).toFixed(2)} total credit</p>
        </div>
      </ScrollReveal>

      {/* Pending Requests */}
      <ScrollReveal delay={100}>
        <div className="px-5 mt-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Pending ({pending.length})
          </p>
          {pending.length === 0 ? (
            <div className="rounded-xl bg-card border border-border p-6 text-center text-sm text-muted-foreground">
              No pending requests
            </div>
          ) : (
            <div className="space-y-2">
              {pending.map((req) => {
                const cfg = typeConfig[req.type];
                const Icon = cfg.icon;
                return (
                  <div key={req.id} className="rounded-xl bg-card border border-border p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Icon size={16} className={cfg.color} />
                        <span className="text-xs font-medium text-muted-foreground">{cfg.label}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{req.date}</span>
                    </div>
                    <p className="text-sm font-medium">{req.studentName}</p>
                    <p className="text-xs text-muted-foreground">{req.studentId} · {req.university}</p>
                    {req.otherRestaurant && (
                      <p className="text-xs text-muted-foreground mt-1">{req.type === "swap_in" ? "From" : "To"}: {req.otherRestaurant}</p>
                    )}
                    <div className="flex gap-2 mt-3">
                      <button onClick={() => handleAction(req.id, "accepted")} className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-accent py-2 text-xs font-semibold text-accent-foreground active:scale-[0.97] transition-transform">
                        <CheckCircle2 size={14} /> Accept
                      </button>
                      <button onClick={() => handleAction(req.id, "rejected")} className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-destructive/10 py-2 text-xs font-semibold text-destructive active:scale-[0.97] transition-transform">
                        <XCircle size={14} /> Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </ScrollReveal>

      {/* Resolved */}
      {resolved.length > 0 && (
        <ScrollReveal delay={160}>
          <div className="px-5 mt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Resolved</p>
            <div className="space-y-2">
              {resolved.map((req) => (
                <div key={req.id} className="rounded-xl bg-card border border-border p-3 flex items-center justify-between opacity-60">
                  <div>
                    <p className="text-sm font-medium">{req.studentName}</p>
                    <p className="text-xs text-muted-foreground">{typeConfig[req.type].label}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${req.status === "accepted" ? "bg-accent/10 text-accent" : req.status === "waiting" ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}`}>
                    {req.status === "waiting" ? "waiting for other restaurant" : req.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      )}
    </div>
  );
}
