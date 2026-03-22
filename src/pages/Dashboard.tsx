import { ScrollReveal } from "@/components/ScrollReveal";
import { TokenCard } from "@/components/TokenCard";
import { TransactionRow } from "@/components/TransactionRow";
import { RestaurantCard } from "@/components/RestaurantCard";
import { mockRestaurants, mockTransactions } from "@/data/mock";
import { Wallet, TrendingUp, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

function getTokenStatus(start: number, end: number): "active" | "pending" | "expired" | "used" {
  const now = new Date().getHours();
  if (now >= start && now < end) return "active";
  if (now < start) return "pending";
  return "expired";
}

export default function Dashboard() {
  const navigate = useNavigate();
  const lunchStatus = getTokenStatus(11, 15);
  const dinnerStatus = getTokenStatus(18, 21);

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <header className="px-5 pt-12 pb-2">
        <ScrollReveal>
          <p className="text-sm text-muted-foreground">Good afternoon 👋</p>
          <h1 className="mt-1 font-display text-3xl font-bold leading-tight tracking-tight">
            Ciao, Marco
          </h1>
        </ScrollReveal>
      </header>

      {/* Wallet summary */}
      <ScrollReveal className="px-5 pt-4" delay={80}>
        <div className="rounded-2xl bg-primary p-5 text-primary-foreground shadow-lg">
          <div className="flex items-center gap-2 text-sm opacity-90">
            <Wallet size={16} />
            <span>Total Balance</span>
          </div>
          <p className="mt-2 font-display text-4xl font-bold tabular-nums leading-none">€47.50</p>
          <div className="mt-4 flex gap-6">
            <div>
              <p className="text-xs opacity-70">Token Balance</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums">€10.00</p>
            </div>
            <div>
              <p className="text-xs opacity-70">Credit Balance</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums">€37.50</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1 text-xs opacity-80">
            <TrendingUp size={12} />
            <span>€5.00 saved today from tokens</span>
          </div>
        </div>
      </ScrollReveal>

      {/* Today's Tokens */}
      <section className="px-5 pt-6">
        <ScrollReveal delay={160}>
          <h2 className="font-display text-lg font-semibold">Today's Tokens</h2>
        </ScrollReveal>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <ScrollReveal delay={220}>
            <TokenCard label="Lunch" timeWindow="11:00 – 15:00" value="€5.00" status={lunchStatus} />
          </ScrollReveal>
          <ScrollReveal delay={280}>
            <TokenCard label="Dinner" timeWindow="18:00 – 21:00" value="€5.00" status={dinnerStatus} />
          </ScrollReveal>
        </div>
      </section>

      {/* Quick picks */}
      <section className="px-5 pt-8">
        <ScrollReveal delay={340}>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Nearby Restaurants</h2>
            <button onClick={() => navigate("/restaurants")} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline active:scale-95">
              See all <ArrowRight size={14} />
            </button>
          </div>
        </ScrollReveal>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {mockRestaurants.slice(0, 4).map((r, i) => (
            <ScrollReveal key={r.id} delay={400 + i * 60}>
              <RestaurantCard restaurant={r} onClick={() => navigate(`/restaurants/${r.id}`)} />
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
            {mockTransactions.slice(0, 4).map((tx) => (
              <TransactionRow key={tx.id} tx={tx} />
            ))}
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
