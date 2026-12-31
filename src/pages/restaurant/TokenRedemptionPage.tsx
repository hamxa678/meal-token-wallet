import { useState, useMemo, useCallback } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { CheckCircle2, XCircle, Zap, Plus, X, Pencil, Search } from "lucide-react";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRedemptions, useRestaurantStudents, useSettings } from "@/hooks/useData";
import { errorMessage, italianToday, must } from "@/lib/platform";
import { Input } from "@/components/ui/input";
import { useCameraScanner, CameraScannerDialog, CameraButton } from "@/components/CameraScanner";

type TokenRedemption = NonNullable<ReturnType<typeof useRedemptions>["data"]>[number];

export default function TokenRedemptionPage() {
  const queryClient = useQueryClient();
  const { data: redemptions = [] } = useRedemptions();
  const { data: students = [] } = useRestaurantStudents();
  const { data: settings } = useSettings();
  const TOKEN_DEFAULTS = {
    lunch: Number(settings?.lunch_token_price ?? 4.3),
    dinner: Number(settings?.dinner_token_price ?? 11.8),
  };
  const [filter, setFilter] = useState<"all" | "success" | "failed">("all");
  const [showRedeemForm, setShowRedeemForm] = useState(false);

  // Redeem form state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [redeemTokenType, setRedeemTokenType] = useState<"lunch" | "dinner">("lunch");
  // null means "use the default price for this token".
  const [typedAmount, setRedeemAmount] = useState<string | null>(null);
  const [redeemStatus, setRedeemStatus] = useState<"success" | "failed">("success");
  const [redeemMessage, setRedeemMessage] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);

  // Camera scanner
  const handleScan = useCallback((studentId: string, studentName: string) => {
    setSelectedStudentId(studentId);
    setSearchQuery(studentName);
    setShowSearchResults(false);
  }, []);

  const scanner = useCameraScanner({ onScan: handleScan });

  const filtered = filter === "all" ? redemptions : redemptions.filter((r) => r.status === filter);
  const successCount = redemptions.filter((r) => r.status === "success").length;
  const failedCount = redemptions.filter((r) => r.status === "failed").length;
  const redeemAmount = typedAmount ?? String(TOKEN_DEFAULTS[redeemTokenType]);
  const totalRedeemed = redemptions.filter((r) => r.status === "success").reduce((s, r) => s + r.amount, 0);

  const matchedStudents = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return students.filter(
      (c) =>
        c.cardActive &&
        (c.studentName.toLowerCase().includes(q) || c.studentId.toLowerCase().includes(q))
    );
  }, [searchQuery, students]);

  const selectedStudent = selectedStudentId
    ? students.find((c) => c.id === selectedStudentId)
    : null;

  const save = useMutation({
    mutationFn: (v: { id?: string; student: string; type: string; amount: number; success: boolean; reason?: string }) =>
      must(supabase.rpc("log_redemption", {
        p_id: v.id ?? (null as unknown as string), p_student: v.student, p_type: v.type, p_amount: v.amount, p_success: v.success, p_reason: v.reason,
      })),
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => queryClient.invalidateQueries(),
  });

  const retryRedemption = (r: TokenRedemption) => {
    save.mutate(
      { id: r.id, student: r.studentUuid, type: r.tokenType, amount: r.amount, success: true },
      { onSuccess: () => toast.success("Token redeemed successfully on retry") },
    );
  };

  const handleTokenTypeChange = (type: "lunch" | "dinner") => {
    setRedeemTokenType(type);
    setRedeemAmount(null);
  };

  const resetForm = () => {
    setSearchQuery("");
    setSelectedStudentId(null);
    setRedeemTokenType("lunch");
    setRedeemAmount(null);
    setRedeemStatus("success");
    setRedeemMessage("");
    setShowSearchResults(false);
    setEditingId(null);
  };

  const handleRedeem = () => {
    if (!selectedStudent) {
      toast.error("Please select a student first.");
      return;
    }
    const amt = parseFloat(redeemAmount);
    if (isNaN(amt) || amt <= 0) {
      toast.error("Enter a valid token amount.");
      return;
    }

    save.mutate(
      {
        id: editingId ?? undefined,
        student: selectedStudent.id,
        type: redeemTokenType,
        amount: amt,
        success: redeemStatus === "success",
        reason: redeemStatus === "failed" ? redeemMessage.trim() || undefined : undefined,
      },
      {
        onSuccess: () => {
          toast.success(editingId ? "Redemption updated successfully" : redeemStatus === "success" ? "Token redeemed successfully" : "Redemption logged as failed");
          resetForm();
          setShowRedeemForm(false);
        },
      },
    );
  };

  const startEdit = (r: TokenRedemption) => {
    setEditingId(r.id);
    setSearchQuery(r.studentName);
    setSelectedStudentId(r.studentUuid);
    setRedeemTokenType(r.tokenType);
    setRedeemAmount(String(r.amount));
    setRedeemStatus(r.status);
    setRedeemMessage(r.failureReason ?? "");
    setShowSearchResults(false);
    setShowRedeemForm(true);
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
            onClick={() => {
              if (showRedeemForm) resetForm();
              setShowRedeemForm(!showRedeemForm);
            }}
            className="flex items-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-semibold text-accent-foreground active:scale-95 transition-transform"
          >
            {showRedeemForm ? <X size={14} /> : <Plus size={14} />}
            {showRedeemForm ? "Cancel" : "Redeem"}
          </button>
        </div>
      </ScrollReveal>

      {/* Redeem / Edit Form */}
      {showRedeemForm && (
        <ScrollReveal delay={30}>
          <div className="mx-5 mt-3 rounded-2xl bg-card border-2 border-accent/30 p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {editingId ? "Edit Redemption" : "New Redemption (after POS swipe)"}
            </p>

            {/* Student search */}
            <div className="relative">
              <label className="text-xs text-muted-foreground mb-1 block">Search Student</label>
              <div className="relative flex gap-2">
                <div className="relative flex-1">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    aria-label="Type student name or ID…" placeholder="Type student name or ID…"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowSearchResults(true);
                      if (!e.target.value.trim()) setSelectedStudentId(null);
                    }}
                    onFocus={() => searchQuery.trim() && setShowSearchResults(true)}
                    className="rounded-xl pl-9"
                  />
                </div>
                <CameraButton onClick={scanner.startCamera} />
              </div>
              {selectedStudent && !showSearchResults && (
                <p className="text-xs text-accent mt-1">
                  ✓ {selectedStudent.studentName} <span className="text-muted-foreground">({selectedStudent.studentId})</span>
                </p>
              )}
              {showSearchResults && searchQuery.trim() && (
                <div className="absolute z-20 left-0 right-0 mt-1 rounded-xl bg-card border border-border shadow-lg max-h-48 overflow-y-auto">
                  {matchedStudents.length === 0 ? (
                    <p className="text-xs text-muted-foreground p-3 text-center">No students found</p>
                  ) : (
                    matchedStudents.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          setSelectedStudentId(s.id);
                          setSearchQuery(s.studentName);
                          setShowSearchResults(false);
                        }}
                        className="w-full text-left px-3 py-2.5 hover:bg-secondary/60 transition-colors flex items-center justify-between"
                      >
                        <span className="text-sm font-medium">{s.studentName}</span>
                        <span className="text-xs text-muted-foreground">{s.studentId}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Token Type</label>
                <div className="flex rounded-xl bg-secondary p-1 gap-1">
                  {(["lunch", "dinner"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => handleTokenTypeChange(t)}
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
                  step="0.1"
                />
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Default: €{TOKEN_DEFAULTS[redeemTokenType].toFixed(1)}
                </p>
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
                  aria-label="e.g. POS terminal offline" placeholder="e.g. POS terminal offline"
                  value={redeemMessage}
                  onChange={(e) => setRedeemMessage(e.target.value)}
                  className="rounded-xl"
                />
              </div>
            )}

            <button
              onClick={handleRedeem}
              disabled={!selectedStudent || save.isPending}
              className="w-full rounded-xl bg-accent py-3 text-sm font-bold text-accent-foreground active:scale-[0.97] transition-transform disabled:opacity-50"
            >
              {editingId ? "Update Redemption" : "Log Redemption"}
            </button>
          </div>
        </ScrollReveal>
      )}

      {/* Stats */}
      <div className="px-5 grid grid-cols-3 gap-2 mt-3">
        <ScrollReveal delay={60}>
          <div className="rounded-xl bg-card border border-border p-3 text-center">
            <p className="text-lg font-bold">€{totalRedeemed.toFixed(1)}</p>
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
                    <p className="text-sm font-medium">{r.studentName} <span className="text-xs font-normal text-muted-foreground">{r.studentId}</span></p>
                    <p className="text-xs text-muted-foreground">{r.tokenType} token · {r.time}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold">€{r.amount.toFixed(2)}</p>
                  <button
                    onClick={() => startEdit(r)}
                    className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
                    title="Edit redemption"
                  >
                    <Pencil size={13} />
                  </button>
                </div>
              </div>
              {r.status === "failed" && (
                <div className="mt-2 rounded-lg bg-destructive/5 p-2">
                  <p className="text-xs text-destructive">{r.failureReason ?? "No reason given"}</p>
                  {r.tokenDate === italianToday() && (
                    <button onClick={() => retryRedemption(r)} disabled={save.isPending} className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-primary active:scale-95 transition-transform">
                      <Zap size={12} /> Retry Redemption
                    </button>
                  )}
                </div>
              )}
            </div>
          </ScrollReveal>
        ))}
      </div>

      <CameraScannerDialog {...scanner} />
    </div>
  );
}
