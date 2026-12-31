import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Truck, Users, XCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { errorMessage, euro, must } from "@/lib/platform";

/** Split and delivery requests from friends, plus pickup codes for deliveries you agreed to. */
export function IncomingInvites() {
  const { student } = useAuth();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["incoming-invites", student?.id],
    enabled: !!student,
    queryFn: async () => {
      const recent = new Date(Date.now() - 2 * 3600_000).toISOString();
      const [invites, deliveries] = await Promise.all([
        must(supabase.from("order_invites").select("*").eq("recipient_id", student!.id).eq("status", "pending").gte("created_at", recent).order("created_at")),
        must(supabase.from("orders").select("*").eq("buddy_id", student!.id).in("status", ["new", "preparing", "ready"]).order("created_at")),
      ]);
      return { invites: invites!, deliveries: deliveries! };
    },
  });

  const respond = useMutation({
    mutationFn: (v: { id: string; accept: boolean }) => must(supabase.rpc("respond_order_invite", { p_id: v.id, p_accept: v.accept })),
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => queryClient.invalidateQueries(),
  });

  if (!data || (data.invites.length === 0 && data.deliveries.length === 0)) return null;

  return (
    <div className="fixed left-0 right-0 top-2 z-40 md:top-24 mx-auto max-h-[45vh] max-w-lg space-y-2 overflow-y-auto px-3">
      {data.invites.map((i) => (
        <div key={i.id} className="flex items-center gap-3 rounded-2xl border-2 border-primary/40 bg-card p-3 shadow-lg">
          {i.kind === "buddy" ? <Truck size={18} className="shrink-0 text-primary" /> : <Users size={18} className="shrink-0 text-primary" />}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{i.sender_name}</p>
            <p className="text-xs text-muted-foreground">
              {i.kind === "buddy"
                ? `Asks you to bring their order from ${i.restaurant_name}`
                : `Split a bill at ${i.restaurant_name}: up to ${euro(i.amount)} from your credit there`}
            </p>
          </div>
          <button aria-label="Accept" disabled={respond.isPending} onClick={() => respond.mutate({ id: i.id, accept: true })} className="flex h-9 w-9 items-center justify-center rounded-lg bg-token-active/15 text-token-active active:scale-90">
            <Check size={16} />
          </button>
          <button aria-label="Reject" disabled={respond.isPending} onClick={() => respond.mutate({ id: i.id, accept: false })} className="flex h-9 w-9 items-center justify-center rounded-lg bg-destructive/10 text-destructive active:scale-90">
            <XCircle size={16} />
          </button>
        </div>
      ))}
      {data.deliveries.map((o) => (
        <div key={o.id} className="flex items-center gap-3 rounded-2xl border border-accent/40 bg-card p-3 shadow-lg">
          <Truck size={18} className="shrink-0 text-accent" />
          <p className="min-w-0 flex-1 text-xs">
            Pick up {o.student_name}'s order{o.status === "ready" ? " — it's ready" : ""}
          </p>
          <p className="font-mono text-base font-bold tracking-widest text-primary">{o.buddy_code}</p>
        </div>
      ))}
    </div>
  );
}
