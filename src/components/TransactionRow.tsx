import { useState } from "react";
import { ArrowUpRight, ArrowDownLeft, UtensilsCrossed, Gift, AlertTriangle, ChevronDown, ChevronUp, RotateCcw } from "lucide-react";

export interface TransactionData {
  id: string;
  type: "order" | "order_refund" | "token_credit" | "gift_sent" | "gift_received" | "redemption_failed";
  description: string;
  amount: string;
  date: string;
  restaurant?: string;
  failureMessage?: string;
}

const typeConfig = {
  order: { icon: UtensilsCrossed, color: "text-token-expired", prefix: "-", bg: "bg-muted" },
  order_refund: { icon: RotateCcw, color: "text-token-active", prefix: "+", bg: "bg-muted" },
  token_credit: { icon: ArrowDownLeft, color: "text-token-active", prefix: "+", bg: "bg-muted" },
  gift_sent: { icon: Gift, color: "text-token-expired", prefix: "-", bg: "bg-muted" },
  gift_received: { icon: Gift, color: "text-token-active", prefix: "+", bg: "bg-muted" },
  redemption_failed: { icon: AlertTriangle, color: "text-destructive", prefix: "×", bg: "bg-destructive/10" },
};

export function TransactionRow({ tx }: { tx: TransactionData }) {
  const cfg = typeConfig[tx.type];
  const Icon = cfg.icon;
  const [expanded, setExpanded] = useState(false);
  const hasFailed = tx.type === "redemption_failed";

  return (
    <div>
      <button
        onClick={hasFailed ? () => setExpanded(!expanded) : undefined}
        className={`flex w-full items-center gap-3 py-3 text-left ${hasFailed ? "cursor-pointer" : "cursor-default"}`}
      >
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cfg.bg}`}>
          <Icon size={18} className={hasFailed ? "text-destructive" : "text-muted-foreground"} />
        </div>
        <div className="min-w-0 flex-1">
          <p className={`truncate text-sm font-medium ${hasFailed ? "text-destructive" : ""}`}>{tx.description}</p>
          <p className="text-xs text-muted-foreground">{tx.date}{tx.restaurant ? ` · ${tx.restaurant}` : ""}</p>
        </div>
        <div className="flex items-center gap-1">
          <span className={`text-sm font-semibold tabular-nums ${cfg.color}`}>
            {cfg.prefix}{tx.amount}
          </span>
          {hasFailed && (
            expanded ? <ChevronUp size={14} className="text-muted-foreground" /> : <ChevronDown size={14} className="text-muted-foreground" />
          )}
        </div>
      </button>
      {hasFailed && expanded && tx.failureMessage && (
        <div className="ml-[52px] mb-2 rounded-xl bg-destructive/5 border border-destructive/15 px-3 py-2.5">
          <p className="text-xs text-destructive/90 leading-relaxed">
            <span className="font-semibold">Restaurant message: </span>
            {tx.failureMessage}
          </p>
        </div>
      )}
    </div>
  );
}
