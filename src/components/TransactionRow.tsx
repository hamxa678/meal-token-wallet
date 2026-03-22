import { ArrowUpRight, ArrowDownLeft, UtensilsCrossed, Gift } from "lucide-react";

export interface TransactionData {
  id: string;
  type: "order" | "token_credit" | "gift_sent" | "gift_received";
  description: string;
  amount: string;
  date: string;
  restaurant?: string;
}

const typeConfig = {
  order: { icon: UtensilsCrossed, color: "text-token-expired", prefix: "-" },
  token_credit: { icon: ArrowDownLeft, color: "text-token-active", prefix: "+" },
  gift_sent: { icon: Gift, color: "text-token-expired", prefix: "-" },
  gift_received: { icon: Gift, color: "text-token-active", prefix: "+" },
};

export function TransactionRow({ tx }: { tx: TransactionData }) {
  const cfg = typeConfig[tx.type];
  const Icon = cfg.icon;

  return (
    <div className="flex items-center gap-3 py-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted">
        <Icon size={18} className="text-muted-foreground" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{tx.description}</p>
        <p className="text-xs text-muted-foreground">{tx.date}{tx.restaurant ? ` · ${tx.restaurant}` : ""}</p>
      </div>
      <span className={`text-sm font-semibold tabular-nums ${cfg.color}`}>
        {cfg.prefix}{tx.amount}
      </span>
    </div>
  );
}
