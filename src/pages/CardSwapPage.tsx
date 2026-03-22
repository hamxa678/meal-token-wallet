import { useState } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { myCreditedRestaurants } from "@/data/mock";
import { ArrowLeftRight, ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function CardSwapPage() {
  const [fromId, setFromId] = useState<string | null>(null);
  const [toId, setToId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const fromRestaurant = myCreditedRestaurants.find((r) => r.id === fromId);
  const availableTo = myCreditedRestaurants.filter((r) => r.id !== fromId);

  const handleSubmit = () => {
    if (!fromId || !toId) return;
    const from = myCreditedRestaurants.find((r) => r.id === fromId);
    const to = myCreditedRestaurants.find((r) => r.id === toId);
    toast.success(`Swap request sent: ${from?.name} → ${to?.name}`);
    setSubmitted(true);
  };

  const handleReset = () => {
    setFromId(null);
    setToId(null);
    setSubmitted(false);
  };

  return (
    <div className="min-h-screen pb-24">
      <header className="px-5 pt-12 pb-2">
        <ScrollReveal>
          <h1 className="font-display text-2xl font-bold tracking-tight">Swap Card</h1>
          <p className="mt-1 text-sm text-muted-foreground text-pretty">
            Request to move your debit card from one restaurant to another.
          </p>
        </ScrollReveal>
      </header>

      {submitted ? (
        <ScrollReveal className="px-5 pt-8">
          <div className="flex flex-col items-center rounded-2xl border border-token-active/20 bg-token-active/5 p-8 text-center">
            <CheckCircle2 size={48} className="text-token-active" />
            <h2 className="mt-4 font-display text-lg font-bold">Request Submitted</h2>
            <p className="mt-2 text-sm text-muted-foreground text-pretty max-w-xs">
              Your card swap request from <span className="font-semibold text-foreground">{fromRestaurant?.name}</span> has been sent.
              You'll be notified once both restaurants confirm.
            </p>
            <button
              onClick={handleReset}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground active:scale-95 transition-transform"
            >
              New Request
            </button>
          </div>
        </ScrollReveal>
      ) : (
        <>
          {/* Info */}
          <ScrollReveal className="px-5 pt-4" delay={80}>
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <ArrowLeftRight size={20} className="text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">How it works</p>
                <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                  Select which restaurant currently holds your card and where you want it moved. Both restaurants will need to confirm.
                  Your existing credits remain at the original restaurant until used.
                </p>
              </div>
            </div>
          </ScrollReveal>

          {/* Step 1: From */}
          <section className="px-5 pt-6">
            <ScrollReveal delay={140}>
              <h2 className="font-display text-base font-semibold">1. Move card from</h2>
            </ScrollReveal>
            <div className="mt-3 space-y-2">
              {myCreditedRestaurants.map((r, i) => (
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
                  <span className="font-medium">{myCreditedRestaurants.find((r) => r.id === fromId)?.name}</span>
                  <ArrowRight size={16} className="text-primary" />
                  <span className="font-medium">{myCreditedRestaurants.find((r) => r.id === toId)?.name}</span>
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
    </div>
  );
}
