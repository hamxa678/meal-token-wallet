import { useState } from "react";
import { Search, ArrowLeftRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAdminTransactions } from "@/hooks/useAdminData";

export default function AdminTransactions() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "order" | "token_redemption" | "gift">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "completed" | "failed" | "pending" | "cancelled">("all");

  const { data: transactions = [] } = useAdminTransactions();

  const filtered = transactions
    .filter((t) => typeFilter === "all" || t.type === typeFilter)
    .filter((t) => statusFilter === "all" || t.status === statusFilter)
    .filter((t) =>
      t.studentName.toLowerCase().includes(search.toLowerCase()) ||
      t.restaurantName.toLowerCase().includes(search.toLowerCase())
    );

  const totalAmount = filtered.filter((t) => t.status === "completed").reduce((s, t) => s + t.amount, 0);

  const typeLabels: Record<string, string> = {
    order: "Order",
    token_redemption: "Token Redemption",
    gift: "Gift",
  };

  const statusColors: Record<string, string> = {
    completed: "bg-accent/10 text-accent",
    failed: "bg-destructive/10 text-destructive",
    pending: "bg-primary/10 text-primary",
    cancelled: "bg-destructive/10 text-destructive",
  };

  const typeColors: Record<string, string> = {
    order: "bg-blue-500/10 text-blue-600",
    token_redemption: "bg-accent/10 text-accent",
    gift: "bg-purple-500/10 text-purple-600",
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Transactions</h1>
        <p className="text-sm text-muted-foreground mt-1">All platform transactions and financial reports</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">€{totalAmount.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">Total (filtered)</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{filtered.length}</p>
            <p className="text-xs text-muted-foreground">Transactions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-destructive">{filtered.filter((t) => t.status === "failed").length}</p>
            <p className="text-xs text-muted-foreground">Failed</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search by student or restaurant..." value={search} onChange={(e) => setSearch(e.target.value)} className="rounded-xl pl-9" />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <div className="flex flex-wrap rounded-xl bg-secondary p-1 gap-1">
          {(["all", "order", "token_redemption", "gift"] as const).map((f) => (
            <button key={f} onClick={() => setTypeFilter(f)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${typeFilter === f ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>
              {f === "all" ? "All Types" : typeLabels[f]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap rounded-xl bg-secondary p-1 gap-1">
          {(["all", "completed", "failed", "pending", "cancelled"] as const).map((f) => (
            <button key={f} onClick={() => setStatusFilter(f)} className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${statusFilter === f ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Transaction List */}
      <div className="space-y-2">
        {filtered.map((tx) => (
          <Card key={tx.id}>
            <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                  <ArrowLeftRight size={16} className="text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium">{tx.studentName}</p>
                  <p className="text-xs text-muted-foreground">{tx.restaurantName} · {tx.date}</p>
                </div>
              </div>
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${typeColors[tx.type]}`}>{typeLabels[tx.type]}</span>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${statusColors[tx.status]}`}>{tx.status}</span>
                <p className="text-sm font-semibold w-16 text-right">€{tx.amount.toFixed(2)}</p>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <Card><CardContent className="p-8 text-center text-sm text-muted-foreground">No transactions found</CardContent></Card>
        )}
      </div>
    </div>
  );
}
