import { useState, useEffect, useRef, useCallback } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import {
  Bell, CheckCircle2, XCircle, Clock, User, Zap, Timer, Copy, MessageSquare,
} from "lucide-react";
import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { errorMessage, formatWhen, italianToday, must } from "@/lib/platform";

interface WelfareRequest {
  id: string;
  studentName: string;
  studentId: string;
  university: string;
  tokenType: "lunch" | "dinner";
  tokenAmount: number;
  status: "pending" | "approved" | "rejected" | "code_received" | "redeemed" | "failed";
  code?: string;
  codeReceivedAt?: number;
  failureReason?: string;
  timerExpired?: boolean;
  time: string;
}

const PREDEFINED_FAILURE_MESSAGES = [
  "POS could not process the code",
  "Token code expired on POS",
  "Network error during redemption",
  "Invalid token code",
  "Student account issue — contact admin",
  "Technical error — please try again later",
];

function CountdownTimer({ startTime, onExpire }: { startTime: number; onExpire: () => void }) {
  const [seconds, setSeconds] = useState(60);
  const expired = useRef(false);

  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, 60 - elapsed);
      setSeconds(remaining);
      if (remaining <= 0 && !expired.current) {
        expired.current = true;
        onExpire();
        clearInterval(interval);
      }
    }, 200);
    return () => clearInterval(interval);
  }, [startTime, onExpire]);

  const pct = (seconds / 60) * 100;
  const isUrgent = seconds <= 15;
  const isExpired = seconds === 0;

  return (
    <div className="flex items-center gap-3">
      <div className="relative h-14 w-14">
        <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
          <circle cx="28" cy="28" r="24" fill="none" strokeWidth="4" className="stroke-secondary" />
          <circle
            cx="28" cy="28" r="24" fill="none" strokeWidth="4"
            strokeDasharray={`${2 * Math.PI * 24}`}
            strokeDashoffset={`${2 * Math.PI * 24 * (1 - pct / 100)}`}
            strokeLinecap="round"
            className={`transition-all duration-200 ${isExpired ? "stroke-destructive" : isUrgent ? "stroke-destructive" : "stroke-accent"}`}
          />
        </svg>
        <span className={`absolute inset-0 flex items-center justify-center text-sm font-bold ${isExpired || isUrgent ? "text-destructive" : "text-foreground"}`}>
          {isExpired ? "0s" : `${seconds}s`}
        </span>
      </div>
      <div>
        <p className={`text-sm font-semibold ${isExpired ? "text-destructive" : isUrgent ? "text-destructive" : "text-foreground"}`}>
          {isExpired ? "Time's up!" : isUrgent ? "Hurry!" : "Time remaining"}
        </p>
        <p className="text-xs text-muted-foreground">
          {isExpired
            ? "You can still mark as Redeemed or Failed"
            : "Redeem this code on POS before it expires"}
        </p>
      </div>
    </div>
  );
}

function FailureMessagePicker({
  onSubmit,
  onCancel,
}: {
  onSubmit: (message: string) => void;
  onCancel: () => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [custom, setCustom] = useState("");

  const finalMessage = selected === "__custom" ? custom : selected;

  return (
    <div className="mt-3 rounded-xl border border-destructive/20 bg-destructive/5 p-3 space-y-3 animate-in slide-in-from-bottom-2">
      <div className="flex items-center gap-2">
        <MessageSquare size={14} className="text-destructive" />
        <p className="text-xs font-semibold text-destructive">Reason for failure</p>
      </div>

      <div className="space-y-1.5">
        {PREDEFINED_FAILURE_MESSAGES.map((msg) => (
          <button
            key={msg}
            onClick={() => { setSelected(msg); setCustom(""); }}
            className={`w-full text-left text-xs px-3 py-2 rounded-lg border transition-colors ${
              selected === msg
                ? "border-destructive bg-destructive/10 text-destructive font-medium"
                : "border-border bg-card text-foreground hover:bg-secondary"
            }`}
          >
            {msg}
          </button>
        ))}

        <button
          onClick={() => setSelected("__custom")}
          className={`w-full text-left text-xs px-3 py-2 rounded-lg border transition-colors ${
            selected === "__custom"
              ? "border-destructive bg-destructive/10 text-destructive font-medium"
              : "border-border bg-card text-foreground hover:bg-secondary"
          }`}
        >
          Write custom message…
        </button>

        {selected === "__custom" && (
          <textarea
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Describe the issue…"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs min-h-[60px] focus:outline-none focus:ring-2 focus:ring-ring"
          />
        )}
      </div>

      <div className="flex gap-2">
        <button
          onClick={onCancel}
          className="flex-1 rounded-xl bg-secondary py-2 text-xs font-medium text-muted-foreground active:scale-[0.97] transition-transform"
        >
          Cancel
        </button>
        <button
          onClick={() => finalMessage && onSubmit(finalMessage)}
          disabled={!finalMessage || (selected === "__custom" && !custom.trim())}
          className="flex-1 rounded-xl bg-destructive py-2 text-xs font-semibold text-destructive-foreground disabled:opacity-40 active:scale-[0.97] transition-transform"
        >
          Confirm Failed
        </button>
      </div>
    </div>
  );
}

export default function WelfareRequestsPage() {
  const { restaurant } = useAuth();
  const queryClient = useQueryClient();
  const [showFailurePicker, setShowFailurePicker] = useState<string | null>(null);
  const [expiredIds, setExpiredIds] = useState<string[]>([]);

  const { data: rows = [] } = useQuery({
    queryKey: ["welfare-incoming", restaurant?.id],
    enabled: !!restaurant,
    queryFn: async () =>
      (await must(
        supabase.from("welfare_requests").select("*").eq("restaurant_id", restaurant!.id).neq("status", "cancelled")
          // Today's requests, plus any code still waiting for a result.
          .or(`token_date.eq.${italianToday()},status.eq.code_sent`)
          .order("created_at", { ascending: false }).limit(100),
      )) ?? [],
  });

  const requests: WelfareRequest[] = rows.map((r) => {
    const codeReceivedAt = r.code_sent_at ? Date.parse(r.code_sent_at) : undefined;
    return {
      id: r.id,
      studentName: r.student_name,
      studentId: r.student_code,
      university: r.university,
      tokenType: r.token_type as "lunch" | "dinner",
      tokenAmount: Number(r.amount),
      status: (r.status === "code_sent" ? "code_received" : r.status) as WelfareRequest["status"],
      code: r.code ?? undefined,
      codeReceivedAt,
      failureReason: r.failure_reason ?? undefined,
      timerExpired: expiredIds.includes(r.id) || (!!codeReceivedAt && Date.now() - codeReceivedAt >= 60_000),
      time: formatWhen(r.created_at),
    };
  });

  const action = useMutation({
    mutationFn: async (run: () => Promise<void>) => run(),
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => queryClient.invalidateQueries(),
  });

  const respond = (id: string, approve: boolean) =>
    action.mutate(async () => {
      await must(supabase.rpc("respond_welfare_request", { p_id: id, p_approve: approve }));
      if (approve) toast.success("Request approved. Waiting for student to send code…");
      else toast.info("Request rejected.");
    });
  const handleApprove = (id: string) => respond(id, true);
  const handleReject = (id: string) => respond(id, false);

  const resolve = (id: string, success: boolean, reason?: string) =>
    action.mutate(async () => {
      await must(supabase.rpc("resolve_welfare_request", { p_id: id, p_success: success, p_reason: reason }));
      setShowFailurePicker(null);
      if (success) toast.success("Token redeemed successfully! ✓");
      else toast.error("Redemption marked as failed.");
    });
  const handleMarkRedeemed = (id: string) => resolve(id, true);
  const handleMarkFailed = (id: string, reason: string) => resolve(id, false, reason);

  const handleTimerExpired = useCallback((id: string) => {
    // Don't auto-fail — just mark timer as expired so UI shows "time's up" but keeps buttons
    setExpiredIds((prev) => [...prev, id]);
    toast("⏱ Timer expired — please mark Redeemed or Failed manually.", { duration: 5000 });
  }, []);

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code).then(() => toast.success("Code copied to clipboard"));
  };

  const pending = requests.filter((r) => r.status === "pending");
  const approved = requests.filter((r) => r.status === "approved");
  const codeReceived = requests.filter((r) => r.status === "code_received");
  const resolved = requests.filter((r) => ["redeemed", "failed", "rejected"].includes(r.status));

  return (
    <div className="min-h-screen pb-24">
      <ScrollReveal>
        <div className="px-5 pt-14 pb-2">
          <h1 className="font-display text-2xl font-bold tracking-tight">360 Welfare</h1>
          <p className="text-sm text-muted-foreground mt-1">Remote token redemption requests</p>
        </div>
      </ScrollReveal>

      {/* Code Received — URGENT */}
      {codeReceived.map((req) => (
        <ScrollReveal key={req.id} delay={30}>
          <div className={`mx-5 mt-3 rounded-2xl border-2 p-4 ${
            req.timerExpired
              ? "border-destructive/30 bg-destructive/5"
              : "border-accent/50 bg-accent/5 animate-pulse-once"
          }`}>
            <div className="flex items-center gap-2 mb-3">
              <Zap size={16} className={req.timerExpired ? "text-destructive" : "text-accent"} />
              <p className={`text-xs font-bold uppercase tracking-wider ${req.timerExpired ? "text-destructive" : "text-accent"}`}>
                {req.timerExpired ? "Timer Expired — Mark Status" : "Code Received — Act Now!"}
              </p>
            </div>

            <div className="flex items-center gap-3 mb-3">
              <User size={16} className="text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">{req.studentName}</p>
                <p className="text-xs text-muted-foreground">{req.studentId} · {req.university}</p>
              </div>
            </div>

            {/* Code display */}
            <div className="rounded-xl bg-card border border-border p-3 flex items-center justify-between mb-3">
              <div>
                <p className="text-xs text-muted-foreground">Token Code</p>
                <p className={`text-2xl font-mono font-bold tracking-[0.2em] ${req.timerExpired ? "text-muted-foreground" : ""}`}>{req.code}</p>
              </div>
              <button onClick={() => copyCode(req.code!)} className="p-2 rounded-lg hover:bg-secondary transition-colors">
                <Copy size={16} className="text-muted-foreground" />
              </button>
            </div>

            {/* Countdown */}
            {req.codeReceivedAt && !req.timerExpired && (
              <CountdownTimer
                startTime={req.codeReceivedAt}
                onExpire={() => handleTimerExpired(req.id)}
              />
            )}

            {req.timerExpired && (
              <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 mb-2">
                <Clock size={14} className="text-destructive" />
                <p className="text-xs text-destructive font-medium">
                  1 minute elapsed — did you redeem on POS? Please confirm below.
                </p>
              </div>
            )}

            <p className="text-xs text-muted-foreground mt-2 capitalize">
              {req.tokenType} token · €{req.tokenAmount.toFixed(2)}
            </p>

            {/* Actions */}
            {showFailurePicker !== req.id ? (
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => handleMarkRedeemed(req.id)}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-accent py-2.5 text-xs font-semibold text-accent-foreground active:scale-[0.97] transition-transform"
                >
                  <CheckCircle2 size={14} /> Redeemed
                </button>
                <button
                  onClick={() => setShowFailurePicker(req.id)}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-destructive/10 py-2.5 text-xs font-semibold text-destructive active:scale-[0.97] transition-transform"
                >
                  <XCircle size={14} /> Failed
                </button>
              </div>
            ) : (
              <FailureMessagePicker
                onSubmit={(msg) => handleMarkFailed(req.id, msg)}
                onCancel={() => setShowFailurePicker(null)}
              />
            )}
          </div>
        </ScrollReveal>
      ))}

      {/* Pending Requests */}
      {pending.length > 0 && (
        <ScrollReveal delay={60}>
          <div className="px-5 mt-4">
            <div className="flex items-center gap-2 mb-3">
              <Bell size={14} className="text-primary animate-bounce" />
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Incoming Requests ({pending.length})
              </p>
            </div>
            <div className="space-y-2">
              {pending.map((req) => (
                <div key={req.id} className="rounded-xl bg-card border-2 border-primary/20 p-4 animate-in slide-in-from-top-2">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <User size={14} className="text-primary" />
                      <div>
                        <p className="text-sm font-medium">{req.studentName}</p>
                        <p className="text-xs text-muted-foreground">{req.studentId} · {req.university}</p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">{req.time}</span>
                  </div>
                  <p className="text-xs text-muted-foreground capitalize mb-3">
                    Wants to redeem {req.tokenType} token · €{req.tokenAmount.toFixed(2)}
                  </p>
                  <p className="text-[10px] text-primary/70 mb-3 italic">
                    ⚠ This student does NOT have their card with you. They're using 360 Welfare for remote redemption.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(req.id)}
                      className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-accent py-2.5 text-xs font-semibold text-accent-foreground active:scale-[0.97] transition-transform"
                    >
                      <CheckCircle2 size={14} /> Approve
                    </button>
                    <button
                      onClick={() => handleReject(req.id)}
                      className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-destructive/10 py-2.5 text-xs font-semibold text-destructive active:scale-[0.97] transition-transform"
                    >
                      <XCircle size={14} /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* Approved — waiting for code */}
      {approved.length > 0 && (
        <ScrollReveal delay={100}>
          <div className="px-5 mt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Waiting for Code ({approved.length})
            </p>
            <div className="space-y-2">
              {approved.map((req) => (
                <div key={req.id} className="rounded-xl bg-card border border-border p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock size={14} className="text-primary animate-pulse" />
                    <p className="text-sm font-medium">{req.studentName}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">Waiting for student to send 360 Welfare code…</p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* Empty state */}
      {pending.length === 0 && approved.length === 0 && codeReceived.length === 0 && resolved.length === 0 && (
        <ScrollReveal delay={80}>
          <div className="mx-5 mt-8 rounded-2xl border border-border bg-card p-8 text-center">
            <Bell size={32} className="text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No welfare requests yet. Students will appear here when they request remote token redemption.</p>
          </div>
        </ScrollReveal>
      )}

      {/* Resolved */}
      {resolved.length > 0 && (
        <ScrollReveal delay={140}>
          <div className="px-5 mt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              History
            </p>
            <div className="space-y-2">
              {resolved.map((req) => (
                <div key={req.id} className="rounded-xl bg-card border border-border p-3 flex items-center justify-between opacity-70">
                  <div className="flex items-center gap-2">
                    {req.status === "redeemed" && <CheckCircle2 size={14} className="text-accent" />}
                    {req.status === "failed" && <XCircle size={14} className="text-destructive" />}
                    {req.status === "rejected" && <XCircle size={14} className="text-muted-foreground" />}
                    <div>
                      <p className="text-sm font-medium">{req.studentName}</p>
                      <p className="text-xs text-muted-foreground capitalize">{req.tokenType} · €{req.tokenAmount.toFixed(2)}</p>
                      {req.failureReason && (
                        <p className="text-[10px] text-destructive mt-0.5">💬 {req.failureReason}</p>
                      )}
                    </div>
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    req.status === "redeemed" ? "bg-accent/10 text-accent" :
                    req.status === "failed" ? "bg-destructive/10 text-destructive" :
                    "bg-secondary text-muted-foreground"
                  }`}>
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      )}
    </div>
  );
}
