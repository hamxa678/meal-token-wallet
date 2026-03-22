import { ScrollReveal } from "@/components/ScrollReveal";
import { TokenCard } from "@/components/TokenCard";
import { TransactionRow } from "@/components/TransactionRow";
import { mockTransactions } from "@/data/mock";
import { Wallet as WalletIcon, ArrowUpRight, ArrowDownLeft } from "lucide-react";

export default function WalletPage() {
  return (
    <div className="min-h-screen pb-24">
      <header className="px-5 pt-12 pb-2">
        <ScrollReveal>
          <h1 className="font-display text-2xl font-bold tracking-tight">Wallet</h1>
        </ScrollReveal>
      </header>

      {/* Balance card */}
      <ScrollReveal className="px-5 pt-4" delay={80}>
        <div className="rounded-2xl bg-primary p-5 text-primary-foreground shadow-lg">
          <div className="flex items-center gap-2 text-sm opacity-90">
            <WalletIcon size={16} />
            <span>Total Balance</span>
          </div>
          <p className="mt-2 font-display text-4xl font-bold tabular-nums leading-none">€47.50</p>
        </div>
      </ScrollReveal>

      {/* Split balances */}
      <div className="mt-4 grid grid-cols-2 gap-3 px-5">
        <ScrollReveal delay={140}>
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ArrowDownLeft size={14} className="text-token-active" />
              Token Balance
            </div>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">€10.00</p>
            <p className="mt-1 text-xs text-muted-foreground">2 tokens today</p>
          </div>
        </ScrollReveal>
        <ScrollReveal delay={200}>
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ArrowUpRight size={14} className="text-primary" />
              Credit Balance
            </div>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">€37.50</p>
            <p className="mt-1 text-xs text-muted-foreground">Usable anytime</p>
          </div>
        </ScrollReveal>
      </div>

      {/* Token status */}
      <section className="px-5 pt-6">
        <ScrollReveal delay={260}>
          <h2 className="font-display text-lg font-semibold">Today's Tokens</h2>
        </ScrollReveal>
        <div className="mt-3 space-y-3">
          <ScrollReveal delay={320}>
            <TokenCard label="Lunch Token" timeWindow="11:00 – 15:00" value="€5.00" status="used" />
          </ScrollReveal>
          <ScrollReveal delay={380}>
            <TokenCard label="Dinner Token" timeWindow="18:00 – 21:00" value="€5.00" status="pending" />
          </ScrollReveal>
        </div>
      </section>

      {/* All transactions */}
      <section className="px-5 pt-6">
        <ScrollReveal delay={440}>
          <h2 className="font-display text-lg font-semibold">All Transactions</h2>
        </ScrollReveal>
        <ScrollReveal delay={500}>
          <div className="mt-2 divide-y divide-border">
            {mockTransactions.map((tx) => (
              <TransactionRow key={tx.id} tx={tx} />
            ))}
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
