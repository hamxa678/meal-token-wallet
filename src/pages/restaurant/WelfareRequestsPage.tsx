import { useState, useEffect, useRef, useCallback } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import {
  Bell, CheckCircle2, XCircle, Clock, User, Zap, Timer, Copy,
} from "lucide-react";
import { toast } from "sonner";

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
  time: string;
}

const MOCK_INCOMING: WelfareRequest[] = [
  {
    id: "wr1",
    studentName: "Raj Patel",
    studentId: "MAT-2024-001",
    university: "Università di Bologna",
    tokenType: "lunch",
    tokenAmount: 4.3,
    status: "pending",
    time: "Just now",
  },
  {
    id: "wr2",
    studentName: "Alessia Rossi",
    studentId: "MAT-2024-042",
    university: "Università di Bologna",
    tokenType: "dinner",
    tokenAmount: 11.8,
    status: "pending",
    time: "2 min ago",
  },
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
            className={`transition-all duration-200 ${isUrgent ? "stroke-destructive" : "stroke-accent"}`}
          />
        </svg>
        <span className={`absolute inset-0 flex items-center justify-center text-sm font-bold ${isUrgent ? "text-destructive" : "text-foreground"}`}>
          {seconds}s
        </span>
      </div>
      <div>
        <p className={`text-sm font-semibold ${isUrgent ? "text-destructive" : "text-foreground"}`}>
          {isUrgent ? "Hurry!" : "Time remaining"}
        </p>
        <p className="text-xs text-muted-foreground">Redeem this code on POS before it expires</p>
      </div>
    </div>
  );
}

export default function WelfareRequestsPage() {
  const [requests, setRequests] = useState<WelfareRequest[]>(MOCK_INCOMING);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Play notification sound for pending requests
  useEffect(() => {
    const hasPending = requests.some((r) => r.status === "pending");
    if (hasPending) {
      try {
        if (!audioRef.current) {
          audioRef.current = new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgkKaviGI5OWOQl5Z/bWRkgI+Wl4+Bf3h8h4uPj4eEgoOGiIqJhoOBgYOGiIqJhYKAgIOGiYqIhIGAg4aJioiEgYCDhomKiA==");
        }
        audioRef.current.play().catch(() => {});
      } catch {}
    }
  }, [requests]);

  const handleApprove = (id: string) => {
    setRequests((prev) =>
      prev.map((r) => r.id === id ? { ...r, status: "approved" as const } : r)
    );
    toast.success("Request approved. Waiting for student to send code…");

    // Simulate student sending code after 3 seconds
    setTimeout(() => {
      const mockCode = `WF${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      setRequests((prev) =>
        prev.map((r) =>
          r.id === id && r.status === "approved"
            ? { ...r, status: "code_received" as const, code: mockCode, codeReceivedAt: Date.now() }
            : r
        )
      );
      toast("🔔 Student sent token code!", { description: "Open it now — 1 minute countdown started!" });
      try {
        new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgkKaviGI5OWOQl5Z/bWRkgI+Wl4+Bf3h8h4uPj4eEgoOGiIqJhoOBgYOGiIqJhYKAgIOGiYqIhIGAg4aJioiEgYCDhomKiA==").play().catch(() => {});
      } catch {}
    }, 3000);
  };

  const handleReject = (id: string) => {
    setRequests((prev) =>
      prev.map((r) => r.id === id ? { ...r, status: "rejected" as const } : r)
    );
    toast.info("Request rejected.");
  };

  const handleMarkRedeemed = useCallback((id: string) => {
    setRequests((prev) =>
      prev.map((r) => r.id === id ? { ...r, status: "redeemed" as const } : r)
    );
    toast.success("Token redeemed successfully! ✓");
  }, []);

  const handleMarkFailed = useCallback((id: string, reason: string) => {
    setRequests((prev) =>
      prev.map((r) => r.id === id ? { ...r, status: "failed" as const, failureReason: reason } : r)
    );
    toast.error("Redemption marked as failed.");
  }, []);

  const handleCodeExpired = useCallback((id: string) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === id && r.status === "code_received"
          ? { ...r, status: "failed" as const, failureReason: "Token code expired — 1 minute timer elapsed" }
          : r
      )
    );
    toast.error("Code expired! 1 minute timer ran out.");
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

      {/* Code Received — URGENT (top priority) */}
      {codeReceived.map((req) => (
        <ScrollReveal key={req.id} delay={30}>
          <div className="mx-5 mt-3 rounded-2xl border-2 border-accent/50 bg-accent/5 p-4 animate-pulse-once">
            <div className="flex items-center gap-2 mb-3">
              <Zap size={16} className="text-accent" />
              <p className="text-xs font-bold uppercase tracking-wider text-accent">Code Received — Act Now!</p>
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
                <p className="text-2xl font-mono font-bold tracking-[0.2em]">{req.code}</p>
              </div>
              <button onClick={() => copyCode(req.code!)} className="p-2 rounded-lg hover:bg-secondary transition-colors">
                <Copy size={16} className="text-muted-foreground" />
              </button>
            </div>

            {/* Countdown */}
            {req.codeReceivedAt && (
              <CountdownTimer
                startTime={req.codeReceivedAt}
                onExpire={() => handleCodeExpired(req.id)}
              />
            )}

            <p className="text-xs text-muted-foreground mt-2 capitalize">
              {req.tokenType} token · €{req.tokenAmount.toFixed(2)}
            </p>

            {/* Actions */}
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => handleMarkRedeemed(req.id)}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-accent py-2.5 text-xs font-semibold text-accent-foreground active:scale-[0.97] transition-transform"
              >
                <CheckCircle2 size={14} /> Redeemed
              </button>
              <button
                onClick={() => handleMarkFailed(req.id, "POS could not process the code")}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-destructive/10 py-2.5 text-xs font-semibold text-destructive active:scale-[0.97] transition-transform"
              >
                <XCircle size={14} /> Failed
              </button>
            </div>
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
                        <p className="text-[10px] text-destructive mt-0.5">{req.failureReason}</p>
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
