import { useNavigate } from "react-router-dom";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Store, LogOut, CreditCard, Users, TrendingUp, AlertTriangle, Crown } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useCardRequests, useRedemptions, useRestaurantOrders, useRestaurantStudents, useRestaurantSummary } from "@/hooks/useData";
import { Announcement } from "@/components/Announcement";
import { initials, italianToday } from "@/lib/platform";

export default function RestaurantDashboard() {
  const navigate = useNavigate();
  const { restaurant, signOut } = useAuth();
  const { data: students = [] } = useRestaurantStudents();
  const { data: orders = [] } = useRestaurantOrders();
  const { data: redemptions = [] } = useRedemptions();
  const { requests } = useCardRequests();

  const { data: summary } = useRestaurantSummary();
  const cards = students.filter((s) => s.cardActive);
  const totalCredit = Number(summary?.credit_held ?? 0);
  const todayTokens = Number(summary?.tokens_today ?? 0);
  const activeCards = Number(summary?.cards_held ?? 0);
  const pendingRequests = Number(summary?.pending_cards ?? 0);
  const activeOrders = Number(summary?.active_orders ?? 0);
  const failedRedemptions = Number(summary?.failed_today ?? 0);

  const handleLogout = async () => {
    await signOut();
    toast.success("Logged out");
    navigate("/login");
  };

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <ScrollReveal>
        <div className="px-5 pt-14 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Store size={22} />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight leading-tight">{restaurant?.name}</h1>
              <p className="text-xs text-muted-foreground">{restaurant?.address || "Restaurant Dashboard"}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => navigate("/r/subscription")} className="p-2 rounded-xl hover:bg-secondary active:scale-95 transition-all text-accent">
              <Crown size={18} />
            </button>
            <button onClick={handleLogout} className="p-2 rounded-xl hover:bg-secondary active:scale-95 transition-all text-muted-foreground">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </ScrollReveal>

      <Announcement />

      {/* Stats Grid */}
      <div className="px-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <ScrollReveal delay={60}>
          <div className="rounded-2xl bg-card border border-border p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <CreditCard size={16} className="text-accent" />
              <span className="text-xs font-medium text-muted-foreground">Total Credits Held</span>
            </div>
            <p className="text-2xl font-bold tracking-tight">€{totalCredit.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground mt-1">€{todayTokens.toFixed(2)} from tokens today</p>
          </div>
        </ScrollReveal>
        <ScrollReveal delay={90}>
          <div className="rounded-2xl bg-card border border-border p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Users size={16} className="text-primary" />
              <span className="text-xs font-medium text-muted-foreground">Student Cards</span>
            </div>
            <p className="text-2xl font-bold tracking-tight">{activeCards}</p>
            <p className="text-xs text-muted-foreground mt-1">{pendingRequests} pending requests</p>
          </div>
        </ScrollReveal>
        <ScrollReveal delay={120}>
          <div className="rounded-2xl bg-card border border-border p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp size={16} className="text-accent" />
              <span className="text-xs font-medium text-muted-foreground">Active Orders</span>
            </div>
            <p className="text-2xl font-bold tracking-tight">{activeOrders}</p>
            <p className="text-xs text-muted-foreground mt-1">today</p>
          </div>
        </ScrollReveal>
        <ScrollReveal delay={150}>
          <div className="rounded-2xl bg-card border border-border p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle size={16} className="text-destructive" />
              <span className="text-xs font-medium text-muted-foreground">Failed Redemptions</span>
            </div>
            <p className="text-2xl font-bold tracking-tight">{failedRedemptions}</p>
            <p className="text-xs text-muted-foreground mt-1">today</p>
          </div>
        </ScrollReveal>
      </div>

      {/* Student Cards List */}
      <ScrollReveal delay={180}>
        <div className="px-5 mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-semibold">Student Cards</h2>
            <button onClick={() => navigate("/r/students")} className="text-xs font-medium text-accent">View all →</button>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {cards.length === 0 && <p className="rounded-xl bg-card border border-border p-4 text-center text-sm text-muted-foreground">No student cards yet.</p>}
            {cards.slice(0, 3).map((card) => (
              <button
                key={card.id}
                onClick={() => navigate(`/r/students/${card.id}`)}
                className="w-full rounded-xl bg-card border border-border p-3 flex items-center justify-between hover:bg-secondary/50 active:scale-[0.98] transition-all text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-secondary flex items-center justify-center text-xs font-semibold text-foreground">
                    {initials(card.studentName)}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{card.studentName}</p>
                    <p className="text-xs text-muted-foreground">{card.studentId}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">€{card.creditBalance.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">credit</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* Recent Orders */}
      <ScrollReveal delay={240}>
        <div className="px-5 mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-semibold">Recent Orders</h2>
            <button onClick={() => navigate("/r/orders")} className="text-xs font-medium text-accent">View all →</button>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {orders.length === 0 && <p className="rounded-xl bg-card border border-border p-4 text-center text-sm text-muted-foreground">No orders yet.</p>}
            {orders.slice(0, 3).map((order) => {
              const statusColors: Record<string, string> = {
                new: "bg-primary/10 text-primary",
                preparing: "bg-[hsl(var(--token-pending))]/10 text-[hsl(var(--token-pending))]",
                ready: "bg-accent/10 text-accent",
                completed: "bg-secondary text-muted-foreground",
                cancelled: "bg-destructive/10 text-destructive",
              };
              return (
                <div key={order.id} className="rounded-xl bg-card border border-border p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{order.studentName}</p>
                    <p className="text-xs text-muted-foreground">{order.items.map(i => i.name).join(", ")}</p>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    <p className="text-sm font-semibold">€{order.total.toFixed(2)}</p>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${statusColors[order.status]}`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
