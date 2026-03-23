import { useState } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { CheckCircle2, XCircle, Clock, Zap } from "lucide-react";
import { toast } from "sonner";
import { mockTokenRedemptions } from "@/data/restaurantMock";
import type { TokenRedemption } from "@/data/restaurantMock";

export default function TokenRedemptionPage() {
  const [redemptions, setRedemptions] = useState<TokenRedemption[]>(mockTokenRedemptions);
  const [filter, setFilter] = useState<"all" | "success" | "failed">("all");

  const filtered = filter === "all" ? redemptions : redemptions.filter((r) => r.status === filter);
  const successCount = redemptions.filter((r) => r.status === "success").length;
  const failedCount = redemptions.filter((r) => r.status === "failed").length;
  const totalRedeemed = redemptions.filter((r) => r.status === "success").reduce((s, r) => s + r.amount, 0);

  const retryRedemption = (id: string) => {
    setRedemptions(redemptions.map((r) => r.id === id ? { ...r, status: "success" as const, failureReason: undefined } : r));
    toast.success("Token redeemed successfully on retry");
  };

  return (
    <div className="min-h-screen pb-24">
      <ScrollReveal>
        <div className="px-5 pt-14 pb-2">
          <h1 className="font-display text-2xl font-bold tracking-tight">Token Redemptions</h1>
          <p className="text-sm text-muted-foreground mt-1">Redeem student meal tokens</p>
        </div>
      </ScrollReveal>

      {/* Stats */}
      <div className="px-5 grid grid-cols-3 gap-2 mt-3">
        <ScrollReveal delay={60}>
          <div className="rounded-xl bg-card border border-border p-3 text-center">
            <p className="text-lg font-bold">€{totalRedeemed}</p>
            <p className="text-[10px] text-muted-foreground">Redeemed</p>
          </div>
        </ScrollReveal>
        <ScrollReveal delay={80}>
          <div className="rounded-xl bg-card border border-border p-3 text-center">
            <p className="text-lg font-bold text-accent">{successCount}</p>
            <p className="text-[10px] text-muted-foreground">Success</p>
          </div>
        </ScrollReveal>
        <ScrollReveal delay={100}>
          <div className="rounded-xl bg-card border border-border p-3 text-center">
            <p className="text-lg font-bold text-destructive">{failedCount}</p>
            <p className="text-[10px] text-muted-foreground">Failed</p>
          </div>
        </ScrollReveal>
      </div>

      {/* Filter */}
      <ScrollReveal delay={120}>
        <div className="px-5 mt-4 flex rounded-xl bg-secondary p-1 gap-1">
          {(["all", "success", "failed"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`flex-1 rounded-lg py-2 text-xs font-medium transition-all active:scale-[0.97] capitalize ${filter === f ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>
              {f}
            </button>
          ))}
        </div>
      </ScrollReveal>

      {/* List */}
      <div className="px-5 mt-4 space-y-2">
        {filtered.map((r, i) => (
          <ScrollReveal key={r.id} delay={140 + i * 30}>
            <div className="rounded-xl bg-card border border-border p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {r.status === "success" ? (
                    <CheckCircle2 size={16} className="text-accent" />
                  ) : (
                    <XCircle size={16} className="text-destructive" />
                  )}
                  <div>
                    <p className="text-sm font-medium">{r.studentName}</p>
                    <p className="text-xs text-muted-foreground">{r.tokenType} token · {r.time}</p>
                  </div>
                </div>
                <p className="text-sm font-semibold">€{r.amount.toFixed(2)}</p>
              </div>
              {r.failureReason && (
                <div className="mt-2 rounded-lg bg-destructive/5 p-2">
                  <p className="text-xs text-destructive">{r.failureReason}</p>
                  <button onClick={() => retryRedemption(r.id)} className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-primary active:scale-95 transition-transform">
                    <Zap size={12} /> Retry Redemption
                  </button>
                </div>
              )}
            </div>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
