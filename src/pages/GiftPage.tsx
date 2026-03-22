import { useState } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Gift, Send, ArrowRight } from "lucide-react";
import { toast } from "sonner";

const friends = [
  { id: "1", name: "Alessia Rossi", initials: "AR" },
  { id: "2", name: "Matteo Bianchi", initials: "MB" },
  { id: "3", name: "Sofia Conti", initials: "SC" },
  { id: "4", name: "Luca Ferrari", initials: "LF" },
];

export default function GiftPage() {
  const [selected, setSelected] = useState<string | null>(null);
  const [amount, setAmount] = useState("");

  const handleSend = () => {
    const friend = friends.find((f) => f.id === selected);
    if (!friend || !amount) return;
    toast.success(`€${parseFloat(amount).toFixed(2)} sent to ${friend.name}!`);
    setSelected(null);
    setAmount("");
  };

  return (
    <div className="min-h-screen pb-24">
      <header className="px-5 pt-12 pb-2">
        <ScrollReveal>
          <h1 className="font-display text-2xl font-bold tracking-tight">Send Credits</h1>
          <p className="mt-1 text-sm text-muted-foreground text-pretty">
            Gift your credit balance to friends. Credits can only be used for food purchases.
          </p>
        </ScrollReveal>
      </header>

      {/* Available balance */}
      <ScrollReveal className="px-5 pt-4" delay={80}>
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Gift size={20} className="text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Available to send</p>
            <p className="font-display text-xl font-bold tabular-nums">€37.50</p>
          </div>
        </div>
      </ScrollReveal>

      {/* Select friend */}
      <section className="px-5 pt-6">
        <ScrollReveal delay={140}>
          <h2 className="font-display text-lg font-semibold">Choose a friend</h2>
        </ScrollReveal>
        <div className="mt-3 space-y-2">
          {friends.map((f, i) => (
            <ScrollReveal key={f.id} delay={200 + i * 60}>
              <button
                onClick={() => setSelected(f.id)}
                className={`flex w-full items-center gap-3 rounded-xl border p-3 transition-all active:scale-[0.98] ${
                  selected === f.id
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card hover:border-primary/30"
                }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground">
                  {f.initials}
                </div>
                <span className="font-medium text-sm">{f.name}</span>
                {selected === f.id && <ArrowRight size={16} className="ml-auto text-primary" />}
              </button>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Amount */}
      {selected && (
        <section className="px-5 pt-6">
          <ScrollReveal>
            <h2 className="font-display text-lg font-semibold">Enter amount</h2>
            <div className="mt-3 flex gap-3">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">€</span>
                <input
                  type="number"
                  min="0.50"
                  max="37.50"
                  step="0.50"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-xl border border-border bg-card py-2.5 pl-8 pr-4 text-sm tabular-nums placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <button
                onClick={handleSend}
                disabled={!amount || parseFloat(amount) <= 0}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors active:scale-95 disabled:opacity-40"
              >
                <Send size={16} />
                Send
              </button>
            </div>
            {/* Quick amounts */}
            <div className="mt-3 flex gap-2">
              {["2.00", "5.00", "10.00"].map((v) => (
                <button
                  key={v}
                  onClick={() => setAmount(v)}
                  className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground active:scale-95"
                >
                  €{v}
                </button>
              ))}
            </div>
          </ScrollReveal>
        </section>
      )}
    </div>
  );
}
