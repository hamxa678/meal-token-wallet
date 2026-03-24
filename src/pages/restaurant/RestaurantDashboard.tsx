import { useNavigate } from "react-router-dom";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Store, LogOut, CreditCard, Users, TrendingUp, AlertTriangle, Crown } from "lucide-react";
import { toast } from "sonner";
import { mockStudentCards, mockRestaurantOrders, mockTokenRedemptions, mockCardRequests } from "@/data/restaurantMock";

export default function RestaurantDashboard() {
  const navigate = useNavigate();
  const restUser = JSON.parse(localStorage.getItem("rest_user") || '{"name":"My Restaurant"}');

  const totalCredit = mockStudentCards.reduce((s, c) => s + c.creditBalance, 0);
  const totalTokens = mockStudentCards.reduce((s, c) => s + c.tokenBalance, 0);
  const activeCards = mockStudentCards.filter((c) => c.status === "active").length;
  const pendingRequests = mockCardRequests.filter((r) => r.status === "pending").length;
  const activeOrders = mockRestaurantOrders.filter((o) => o.status !== "completed").length;
  const failedRedemptions = mockTokenRedemptions.filter((t) => t.status === "failed").length;

  const handleLogout = () => {
    localStorage.removeItem("rest_logged_in");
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
              <h1 className="font-display text-xl font-bold tracking-tight leading-tight">{restUser.name}</h1>
              <p className="text-xs text-muted-foreground">{restUser.address || "Restaurant Dashboard"}</p>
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

      {/* Stats Grid */}
      <div className="px-5 grid grid-cols-2 gap-3">
        <ScrollReveal delay={60}>
          <div className="rounded-2xl bg-card border border-border p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <CreditCard size={16} className="text-accent" />
              <span className="text-xs font-medium text-muted-foreground">Total Credits Held</span>
            </div>
            <p className="text-2xl font-bold tracking-tight">€{totalCredit.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground mt-1">+ €{totalTokens.toFixed(2)} in tokens</p>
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
            <p className="text-xs text-muted-foreground mt-1">need attention</p>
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
          <div className="space-y-2">
            {mockStudentCards.slice(0, 3).map((card) => (
              <button
                key={card.studentId}
                onClick={() => navigate(`/r/students/${card.studentId}`)}
                className="w-full rounded-xl bg-card border border-border p-3 flex items-center justify-between hover:bg-secondary/50 active:scale-[0.98] transition-all text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-secondary flex items-center justify-center text-xs font-semibold text-foreground">
                    {card.studentName.split(" ").map(n => n[0]).join("")}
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
          <div className="space-y-2">
            {mockRestaurantOrders.slice(0, 3).map((order) => {
              const statusColors: Record<string, string> = {
                new: "bg-primary/10 text-primary",
                preparing: "bg-[hsl(var(--token-pending))]/10 text-[hsl(var(--token-pending))]",
                ready: "bg-accent/10 text-accent",
                completed: "bg-secondary text-muted-foreground",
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
