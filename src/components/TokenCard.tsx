import { Clock, CheckCircle2, XCircle } from "lucide-react";

interface TokenCardProps {
  label: string;
  timeWindow: string;
  value: string;
  status: "active" | "pending" | "expired" | "used";
}

const statusConfig = {
  active: { icon: Clock, color: "text-token-active", bg: "bg-token-active/10", label: "Active now" },
  pending: { icon: Clock, color: "text-token-pending", bg: "bg-token-pending/10", label: "Upcoming" },
  expired: { icon: XCircle, color: "text-token-expired", bg: "bg-token-expired/10", label: "Expired" },
  used: { icon: CheckCircle2, color: "text-token-active", bg: "bg-token-active/10", label: "Redeemed" },
};

export function TokenCard({ label, timeWindow, value, status }: TokenCardProps) {
  const cfg = statusConfig[status];
  const Icon = cfg.icon;

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-1 font-display text-2xl font-semibold leading-tight tracking-tight">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{timeWindow}</p>
        </div>
        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${cfg.bg} ${cfg.color}`}>
          <Icon size={12} />
          {cfg.label}
        </span>
      </div>
    </div>
  );
}
