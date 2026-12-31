import { ScrollReveal } from "@/components/ScrollReveal";
import { TransactionRow } from "@/components/TransactionRow";
import { useWallet } from "@/hooks/useData";
import { useState } from "react";

const filters = ["All", "Orders", "Tokens", "Gifts"];

export default function History() {
  const [active, setActive] = useState("All");

  const { activity } = useWallet();

  const filtered = activity.filter((tx) => {
    if (active === "All") return true;
    if (active === "Orders") return tx.type === "order" || tx.type === "order_refund";
    if (active === "Tokens") return tx.type === "token_credit";
    if (active === "Gifts") return tx.type === "gift_sent" || tx.type === "gift_received";
    return true;
  });

  return (
    <div className="min-h-screen pb-24">
      <header className="px-5 pt-12 pb-2">
        <ScrollReveal>
          <h1 className="font-display text-2xl font-bold tracking-tight">Purchase History</h1>
        </ScrollReveal>
      </header>

      <ScrollReveal className="px-5 pt-3" delay={80}>
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setActive(f)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors active:scale-95 ${
                active === f
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </ScrollReveal>

      <ScrollReveal className="px-5 pt-4" delay={160}>
        <div className="divide-y divide-border">
          {filtered.map((tx) => (
            <TransactionRow key={tx.id} tx={tx} />
          ))}
          {filtered.length === 0 && (
            <p className="py-12 text-center text-muted-foreground">No transactions found.</p>
          )}
        </div>
      </ScrollReveal>
    </div>
  );
}
