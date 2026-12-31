import { ScrollReveal } from "@/components/ScrollReveal";
import { TokenCard } from "@/components/TokenCard";
import { TransactionRow } from "@/components/TransactionRow";
import { useAuth } from "@/hooks/useAuth";
import { useWallet } from "@/hooks/useData";
import { Announcement } from "@/components/Announcement";
import { euro, formatMealWindow, initials as getInitials, tokenStatus } from "@/lib/platform";
import { Wallet, TrendingUp, ArrowRight, CreditCard, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function Dashboard() {
  const navigate = useNavigate();
  const { student, signOut } = useAuth();
  const { credited, activity, totalCredit, lunchUsed, dinnerUsed, lunchPrice, dinnerPrice, windows, isPending, isError } = useWallet();
  const lunchStatus = tokenStatus("lunch", lunchUsed, windows);
  const dinnerStatus = tokenStatus("dinner", dinnerUsed, windows);

  const firstName = student?.first_name ?? "Student";
  const initials = getInitials(student?.full_name ?? "ST");

  // Tokens that can still be redeemed today.
  const stillOpen = (s: string) => s === "active" || s === "pending";
  const totalToken = (stillOpen(lunchStatus) ? lunchPrice : 0) + (stillOpen(dinnerStatus) ? dinnerPrice : 0);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const handleLogout = async () => {
    await signOut();
    toast.success("Logged out");
    navigate("/login");
  };

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <header className="px-5 pt-12 pb-2">
        <ScrollReveal>
          <div className="flex items-center justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold shadow-md">
                {initials}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{greeting} 👋</p>
                <h1 className="font-display text-2xl font-bold leading-tight tracking-tight break-words">
                  Ciao, {firstName}
                </h1>
              </div>
            </div>
            <button onClick={handleLogout} className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-muted-foreground hover:text-foreground active:scale-90 transition-colors">
              <LogOut size={16} />
            </button>
          </div>
        </ScrollReveal>
      </header>

      <Announcement />

      {/* Wallet summary */}
      <ScrollReveal className="px-5 pt-4" delay={80}>
        <div className="rounded-2xl bg-primary p-5 text-primary-foreground shadow-lg">
          <div className="flex items-center gap-2 text-sm opacity-90">
            <Wallet size={16} />
            <span>Total Balance</span>
          </div>
          <p className="mt-2 font-display text-4xl font-bold tabular-nums leading-none">€{(totalCredit + totalToken).toFixed(2)}</p>
          <div className="mt-4 flex gap-6">
            <div>
              <p className="text-xs opacity-70">Token Balance</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums">€{totalToken.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs opacity-70">Credit Balance</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums">€{totalCredit.toFixed(2)}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1 text-xs opacity-80">
            <TrendingUp size={12} />
            <span>Across {credited.length} restaurants</span>
          </div>
        </div>
      </ScrollReveal>

      {/* Today's Tokens */}
      <section className="px-5 pt-6">
        <ScrollReveal delay={160}>
          <h2 className="font-display text-lg font-semibold">Today's Tokens</h2>
        </ScrollReveal>
        <div className="mt-3 grid grid-cols-1 min-[400px]:grid-cols-2 gap-4">
          <ScrollReveal delay={220}>
            <TokenCard label="Lunch" timeWindow={formatMealWindow(windows.lunch)} value={euro(lunchPrice)} status={lunchStatus} />
          </ScrollReveal>
          <ScrollReveal delay={280}>
            <TokenCard label="Dinner" timeWindow={formatMealWindow(windows.dinner)} value={euro(dinnerPrice)} status={dinnerStatus} />
          </ScrollReveal>
        </div>
      </section>

      {/* My Restaurants (credited) */}
      <section className="px-5 pt-8">
        <ScrollReveal delay={340}>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">My Restaurants</h2>
            <button onClick={() => navigate("/restaurants")} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline active:scale-95">
              Browse all <ArrowRight size={14} />
            </button>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">Restaurants where you have your card or credit</p>
        </ScrollReveal>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {credited.length === 0 && (
            <p className="rounded-2xl border border-border bg-card p-5 text-center text-sm text-muted-foreground">
              {isError ? "Couldn't load your restaurants." : isPending ? "Loading…" : "No restaurants yet. Deposit your card from the Card tab."}
            </p>
          )}
          {credited.map((r, i) => (
            <ScrollReveal key={r.id} delay={400 + i * 80}>
              <button
                onClick={() => navigate(`/restaurants/${r.id}`)}
                className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left shadow-sm transition-all hover:shadow-md active:scale-[0.98]"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                  <img src={r.image} alt={r.name} className="h-full w-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{r.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{r.cuisine} · {r.cardActive ? `Card since ${r.cardDepositedDate}` : "Credit only"}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <CreditCard size={12} />
                    <span>Balance</span>
                  </div>
                  <p className="text-sm font-bold tabular-nums text-primary mt-0.5">€{r.creditBalance.toFixed(2)}</p>
                </div>
              </button>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Recent activity */}
      <section className="px-5 pt-8 pb-4">
        <ScrollReveal delay={640}>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Recent Activity</h2>
            <button onClick={() => navigate("/history")} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline active:scale-95">
              View all <ArrowRight size={14} />
            </button>
          </div>
        </ScrollReveal>
        <ScrollReveal delay={700}>
          <div className="mt-2 divide-y divide-border">
            {activity.slice(0, 5).map((tx) => (
              <TransactionRow key={tx.id} tx={tx} />
            ))}
            {activity.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">Nothing yet.</p>}
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
