import { useState } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { CheckCircle2, XCircle, Zap, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { mockTokenRedemptions, mockStudentCards } from "@/data/restaurantMock";
import type { TokenRedemption } from "@/data/restaurantMock";
import { Input } from "@/components/ui/input";

export default function TokenRedemptionPage() {
  const [redemptions, setRedemptions] = useState<TokenRedemption[]>(mockTokenRedemptions);
  const [filter, setFilter] = useState<"all" | "success" | "failed">("all");
  const [showRedeemForm, setShowRedeemForm] = useState(false);

  // Redeem form state
  const [redeemStudentId, setRedeemStudentId] = useState("");
  const [redeemTokenType, setRedeemTokenType] = useState<"lunch" | "dinner">("lunch");
  const [redeemAmount, setRedeemAmount] = useState("5");
  const [redeemStatus, setRedeemStatus] = useState<"success" | "failed">("success");
  const [redeemMessage, setRedeemMessage] = useState("");

  const filtered = filter === "all" ? redemptions : redemptions.filter((r) => r.status === filter);
  const successCount = redemptions.filter((r) => r.status === "success").length;
  const failedCount = redemptions.filter((r) => r.status === "failed").length;
  const totalRedeemed = redemptions.filter((r) => r.status === "success").reduce((s, r) => s + r.amount, 0);

  const retryRedemption = (id: string) => {
    setRedemptions(redemptions.map((r) => r.id === id ? { ...r, status: "success" as const, failureReason: undefined } : r));
    toast.success("Token redeemed successfully on retry");
  };

  const matchedStudent = mockStudentCards.find(
    (c) => c.studentId.toLowerCase() === redeemStudentId.trim().toLowerCase()
  );

  const handleRedeem = () => {
    if (!matchedStudent) {
      toast.error("Student not found. Check the ID.");
      return;
    }
    const amt = parseFloat(redeemAmount);
    if (isNaN(amt) || amt <= 0) {
      toast.error("Enter a valid token amount.");
      return;
    }

    const newRedemption: TokenRedemption = {
      id: `tr-${Date.now()}`,
      studentName: matchedStudent.studentName,
      tokenType: redeemTokenType,
      amount: amt,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: redeemStatus,
      failureReason: redeemStatus === "failed" && redeemMessage.trim() ? redeemMessage.trim() : undefined,
    };

    setRedemptions([newRedemption, ...redemptions]);
    toast.success(redeemStatus === "success" ? "Token redeemed successfully" : "Redemption logged as failed");

    // Reset form
    setRedeemStudentId("");
    setRedeemAmount("5");
    setRedeemStatus("success");
    setRedeemMessage("");
    setShowRedeemForm(false);
  };

  return (
    <div className="min-h-screen pb-24">
      <ScrollReveal>
        <div className="px-5 pt-14 pb-2 flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">Token Redemptions</h1>
            <p className="text-sm text-muted-foreground mt-1">Redeem student meal tokens</p>
          </div>
          <button
            onClick={() => setShowRedeemForm(!showRedeemForm)}
            className="flex items-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-semibold text-accent-foreground active:scale-95 transition-transform"
          >
            {showRedeemForm ? <X size={14} /> : <Plus size={14} />}
            {showRedeemForm ? "Cancel" : "Redeem"}
          </button>
        </div>
      </ScrollReveal>

      {/* Redeem Form */}
      {showRedeemForm && (
        <ScrollReveal delay={30}>
          <div className="mx-5 mt-3 rounded-2xl bg-card border-2 border-accent/30 p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">New Redemption (after POS swipe)</p>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Student ID</label>
              <Input
                placeholder="e.g. MAT-2024-001"
                value={redeemStudentId}
                onChange={(e) => setRedeemStudentId(e.target.value)}
                className="rounded-xl"
              />
              {redeemStudentId && matchedStudent && (
                <p className="text-xs text-accent mt-1">✓ {matchedStudent.studentName}</p>
              )}
              {redeemStudentId && !matchedStudent && (
                <p className="text-xs text-destructive mt-1">Student not found</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Token Type</label>
                <div className="flex rounded-xl bg-secondary p-1 gap-1">
                  {(["lunch", "dinner"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setRedeemTokenType(t)}
                      className={`flex-1 rounded-lg py-2 text-xs font-medium capitalize transition-all ${redeemTokenType === t ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Amount (€)</label>
                <Input
                  type="number"
                  value={redeemAmount}
                  onChange={(e) => setRedeemAmount(e.target.value)}
                  className="rounded-xl"
                  min="0"
                  step="0.5"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">POS Result</label>
              <div className="flex rounded-xl bg-secondary p-1 gap-1">
                <button
                  onClick={() => setRedeemStatus("success")}
                  className={`flex-1 rounded-lg py-2 text-xs font-medium transition-all ${redeemStatus === "success" ? "bg-accent/10 text-accent shadow-sm" : "text-muted-foreground"}`}
                >
                  ✓ Success
                </button>
                <button
                  onClick={() => setRedeemStatus("failed")}
                  className={`flex-1 rounded-lg py-2 text-xs font-medium transition-all ${redeemStatus === "failed" ? "bg-destructive/10 text-destructive shadow-sm" : "text-muted-foreground"}`}
                >
                  ✗ Failed
                </button>
              </div>
            </div>

            {redeemStatus === "failed" && (
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Failure Reason</label>
                <Input
                  placeholder="e.g. POS terminal offline"
                  value={redeemMessage}
                  onChange={(e) => setRedeemMessage(e.target.value)}
                  className="rounded-xl"
                />
              </div>
            )}

            <button
              onClick={handleRedeem}
              disabled={!matchedStudent}
              className="w-full rounded-xl bg-accent py-3 text-sm font-bold text-accent-foreground active:scale-[0.97] transition-transform disabled:opacity-50"
            >
              Log Redemption
            </button>
          </div>
        </ScrollReveal>
      )}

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
