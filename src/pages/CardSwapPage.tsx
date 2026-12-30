import { useState } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useRestaurants } from "@/hooks/useData";
import { errorMessage, formatDay, formatWhen, must } from "@/lib/platform";
import { ArrowLeftRight, ArrowRight, CheckCircle2, CreditCard, Plus } from "lucide-react";
import { toast } from "sonner";

type Tab = "deposit" | "swap";

export default function CardSwapPage() {
  const [tab, setTab] = useState<Tab>("deposit");

  return (
    <div className="min-h-screen pb-24">
      <header className="px-5 pt-12 pb-2">
        <ScrollReveal>
          <h1 className="font-display text-2xl font-bold tracking-tight">Submit Card</h1>
          <p className="mt-1 text-sm text-muted-foreground text-pretty">
            Deposit your debit card at a restaurant or swap between restaurants.
          </p>
        </ScrollReveal>
      </header>

      {/* Tab switcher */}
      <ScrollReveal delay={60}>
        <div className="mx-5 mt-2 flex rounded-xl bg-secondary p-1 gap-1">
          <button
            onClick={() => setTab("deposit")}
            className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-medium transition-all ${
              tab === "deposit" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            }`}
          >
            <CreditCard size={14} /> Deposit Card
          </button>
          <button
            onClick={() => setTab("swap")}
            className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-medium transition-all ${
              tab === "swap" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            }`}
          >
            <ArrowLeftRight size={14} /> Swap Card
          </button>
        </div>
      </ScrollReveal>

      {tab === "deposit" ? <DepositTab /> : <SwapTab />}
      <MyRequests />
    </div>
  );
}

/** The student's cards, past restaurants and requests. */
function useCards() {
  const { student } = useAuth();
  const queryClient = useQueryClient();
  const { data: restaurants = [] } = useRestaurants();
  const { data } = useQuery({
    queryKey: ["cards", student?.id],
    enabled: !!student,
    queryFn: async () => {
      const [placements, requests] = await Promise.all([
        must(supabase.from("card_placements").select("*").eq("student_id", student!.id)),
        must(supabase.from("card_requests").select("*").eq("student_id", student!.id).order("created_at", { ascending: false }).limit(20)),
      ]);
      return { placements: placements!, requests: requests! };
    },
  });
  const chosen = restaurants.flatMap((r) => {
    const p = data?.placements.find((x) => x.restaurant_id === r.id);
    return p ? [{ ...r, active: p.active, cardDepositedDate: formatDay(p.deposited_at) }] : [];
  });
  const request = useMutation({
    mutationFn: (v: { to: string; from?: string }) => must(supabase.rpc("request_card", { p_restaurant: v.to, p_from: v.from })),
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => queryClient.invalidateQueries(),
  });
  return { restaurants, chosen, active: chosen.filter((r) => r.active), requests: data?.requests ?? [], request };
}

function MyRequests() {
  const { restaurants, requests } = useCards();
  if (requests.length === 0) return null;
  const nameOf = (id: string | null) => restaurants.find((r) => r.id === id)?.name ?? "Restaurant";
  return (
    <div className="px-5 pt-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Your requests</p>
      <div className="space-y-2">
        {requests.slice(0, 5).map((q) => (
          <div key={q.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {q.from_restaurant_id ? `${nameOf(q.from_restaurant_id)} → ` : ""}{nameOf(q.restaurant_id)}
              </p>
              <p className="text-xs text-muted-foreground">{formatWhen(q.created_at)}</p>
            </div>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${q.status === "accepted" ? "bg-accent/10 text-accent" : q.status === "rejected" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
              {q.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Deposit Tab ── */
function DepositTab() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const { restaurants, active, request } = useCards();

  const depositedIds = new Set(active.map((r) => r.id));
  const availableRestaurants = restaurants.filter((r) => !depositedIds.has(r.id));

  const handleSubmit = () => {
    if (!selectedId) return;
    const restaurant = restaurants.find((r) => r.id === selectedId);
    request.mutate({ to: selectedId }, {
      onSuccess: () => {
        toast.success(`Card deposit request sent to ${restaurant?.name}`);
        setSubmitted(true);
      },
    });
  };

  if (submitted) {
    const restaurant = restaurants.find((r) => r.id === selectedId);
    return (
      <ScrollReveal className="px-5 pt-8">
        <div className="flex flex-col items-center rounded-2xl border border-accent/20 bg-accent/5 p-8 text-center">
          <CheckCircle2 size={48} className="text-accent" />
          <h2 className="mt-4 font-display text-lg font-bold">Request Submitted</h2>
          <p className="mt-2 text-sm text-muted-foreground text-pretty max-w-xs">
            Your card deposit request to <span className="font-semibold text-foreground">{restaurant?.name}</span> has been sent. You'll be notified once the restaurant confirms.
          </p>
          <button
            onClick={() => { setSelectedId(null); setSubmitted(false); }}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground active:scale-95 transition-transform"
          >
            <Plus size={14} /> New Request
          </button>
        </div>
      </ScrollReveal>
    );
  }

  return (
    <>
      {/* Info */}
      <ScrollReveal className="px-5 pt-4" delay={100}>
        <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <CreditCard size={20} className="text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">How card deposit works</p>
            <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
              Choose a restaurant where you'd like to deposit your debit card. The restaurant needs to accept your request before you can start using tokens and credits there.
            </p>
          </div>
        </div>
      </ScrollReveal>

      {/* Already deposited */}
      {active.length > 0 && (
        <ScrollReveal className="px-5 pt-5" delay={120}>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            Card already deposited ({active.length})
          </p>
          <div className="space-y-2">
            {active.map((r) => (
              <div key={r.id} className="flex items-center gap-3 rounded-xl border border-accent/20 bg-accent/5 p-3">
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                  <img src={r.image} alt={r.name} className="h-full w-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{r.name}</p>
                  <p className="text-xs text-muted-foreground">Since {r.cardDepositedDate}</p>
                </div>
                <CheckCircle2 size={16} className="text-accent shrink-0" />
              </div>
            ))}
          </div>
        </ScrollReveal>
      )}

      {/* Available restaurants */}
      <section className="px-5 pt-5">
        <ScrollReveal delay={160}>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            Choose a restaurant to deposit
          </p>
        </ScrollReveal>
        {availableRestaurants.length === 0 ? (
          <ScrollReveal delay={180}>
            <div className="rounded-xl bg-card border border-border p-6 text-center text-sm text-muted-foreground">
              {restaurants.length === 0 ? "No restaurants have joined yet." : "You've deposited your card at all available restaurants."}
            </div>
          </ScrollReveal>
        ) : (
          <div className="space-y-2">
            {availableRestaurants.map((r, i) => (
              <ScrollReveal key={r.id} delay={180 + i * 50}>
                <button
                  onClick={() => setSelectedId(r.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 transition-all active:scale-[0.98] ${
                    selectedId === r.id ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/30"
                  }`}
                >
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <img src={r.image} alt={r.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <p className="font-medium text-sm truncate">{r.name}</p>
                    <p className="text-xs text-muted-foreground">{r.cuisine} · {r.address}</p>
                  </div>
                  {selectedId === r.id && <ArrowRight size={14} className="text-primary" />}
                </button>
              </ScrollReveal>
            ))}
          </div>
        )}
      </section>

      {/* Submit */}
      {selectedId && (
        <ScrollReveal className="px-5 pt-5">
          <button
            onClick={handleSubmit}
            disabled={request.isPending}
            className="w-full rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-lg active:scale-[0.98] transition-transform disabled:opacity-50"
          >
            Submit Deposit Request
          </button>
        </ScrollReveal>
      )}
    </>
  );
}

/* ── Swap Tab ── */
function SwapTab() {
  const [fromId, setFromId] = useState<string | null>(null);
  const [toId, setToId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const { chosen, active, request } = useCards();

  const fromRestaurant = active.find((r) => r.id === fromId);
  const availableTo = chosen.filter((r) => r.id !== fromId);

  const handleSubmit = () => {
    if (!fromId || !toId) return;
    const from = chosen.find((r) => r.id === fromId);
    const to = chosen.find((r) => r.id === toId);
    request.mutate({ to: toId, from: fromId }, {
      onSuccess: () => {
        toast.success(`Swap request sent: ${from?.name} → ${to?.name}`);
        setSubmitted(true);
      },
    });
  };

  if (submitted) {
    return (
      <ScrollReveal className="px-5 pt-8">
        <div className="flex flex-col items-center rounded-2xl border border-accent/20 bg-accent/5 p-8 text-center">
          <CheckCircle2 size={48} className="text-accent" />
          <h2 className="mt-4 font-display text-lg font-bold">Swap Request Submitted</h2>
          <p className="mt-2 text-sm text-muted-foreground text-pretty max-w-xs">
            Your card swap request from <span className="font-semibold text-foreground">{fromRestaurant?.name}</span> has been sent. You'll be notified once both restaurants confirm.
          </p>
          <button
            onClick={() => { setFromId(null); setToId(null); setSubmitted(false); }}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground active:scale-95 transition-transform"
          >
            New Request
          </button>
        </div>
      </ScrollReveal>
    );
  }

  return (
    <>
      {/* Info */}
      <ScrollReveal className="px-5 pt-4" delay={100}>
        <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <ArrowLeftRight size={20} className="text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">How card swap works</p>
            <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
              Select which restaurant currently holds your card and where you want it moved. Both restaurants will need to confirm. Your existing credits remain until used.
            </p>
          </div>
        </div>
      </ScrollReveal>

      {active.length === 0 || chosen.length < 2 ? (
        <ScrollReveal className="px-5 pt-6" delay={140}>
          <div className="rounded-xl bg-card border border-border p-6 text-center text-sm text-muted-foreground">
            You need to have used at least 2 restaurants to swap. Use the "Deposit Card" tab first.
          </div>
        </ScrollReveal>
      ) : (
        <>
          {/* Step 1: From */}
          <section className="px-5 pt-6">
            <ScrollReveal delay={140}>
              <h2 className="font-display text-base font-semibold">1. Move card from</h2>
            </ScrollReveal>
            <div className="mt-3 space-y-2">
              {active.map((r, i) => (
                <ScrollReveal key={r.id} delay={180 + i * 50}>
                  <button
                    onClick={() => { setFromId(r.id); if (toId === r.id) setToId(null); }}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 transition-all active:scale-[0.98] ${
                      fromId === r.id ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/30"
                    }`}
                  >
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <img src={r.image} alt={r.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <p className="font-medium text-sm truncate">{r.name}</p>
                      <p className="text-xs text-muted-foreground">Card since {r.cardDepositedDate}</p>
                    </div>
                    {fromId === r.id && <ArrowRight size={14} className="text-primary" />}
                  </button>
                </ScrollReveal>
              ))}
            </div>
          </section>

          {/* Step 2: To */}
          {fromId && availableTo.length > 0 && (
            <section className="px-5 pt-6">
              <ScrollReveal>
                <h2 className="font-display text-base font-semibold">2. Move card to</h2>
              </ScrollReveal>
              <div className="mt-3 space-y-2">
                {availableTo.map((r, i) => (
                  <ScrollReveal key={r.id} delay={60 + i * 50}>
                    <button
                      onClick={() => setToId(r.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border p-3 transition-all active:scale-[0.98] ${
                        toId === r.id ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/30"
                      }`}
                    >
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <img src={r.image} alt={r.name} className="h-full w-full object-cover" />
                      </div>
                      <div className="flex-1 text-left min-w-0">
                        <p className="font-medium text-sm truncate">{r.name}</p>
                        <p className="text-xs text-muted-foreground">{r.cuisine}</p>
                      </div>
                      {toId === r.id && <ArrowRight size={14} className="text-primary" />}
                    </button>
                  </ScrollReveal>
                ))}
              </div>
            </section>
          )}

          {/* Submit */}
          {fromId && toId && (
            <ScrollReveal className="px-5 pt-6">
              <div className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-center justify-center gap-3 text-sm">
                  <span className="font-medium">{fromRestaurant?.name}</span>
                  <ArrowRight size={16} className="text-primary" />
                  <span className="font-medium">{chosen.find((r) => r.id === toId)?.name}</span>
                </div>
              </div>
              <button
                onClick={handleSubmit}
                className="mt-4 w-full rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-lg active:scale-[0.98] transition-transform"
              >
                Submit Swap Request
              </button>
            </ScrollReveal>
          )}
        </>
      )}
    </>
  );
}
