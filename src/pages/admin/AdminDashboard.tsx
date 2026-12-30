import { Store, GraduationCap, ArrowLeftRight, Ticket, TrendingUp, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAdminCoupons, useAdminRestaurants, useAdminStudents, useAdminTransactions } from "@/hooks/useAdminData";
import { italianToday } from "@/lib/platform";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { data: restaurants = [] } = useAdminRestaurants();
  const { data: students = [] } = useAdminStudents();
  const { data: transactions = [] } = useAdminTransactions();
  const { data: coupons = [] } = useAdminCoupons();

  const activeRestaurants = restaurants.filter((r) => r.status === "active").length;
  const pendingRestaurants = restaurants.filter((r) => r.status === "pending").length;
  const activeStudents = students.filter((s) => s.status === "active").length;
  const totalRevenue = restaurants.reduce((s, r) => s + r.totalRevenue, 0);
  const failedTx = transactions.filter((t) => t.status === "failed").length;
  const activeCoupons = coupons.filter((c) => c.status === "active" && (!c.valid_until || c.valid_until >= italianToday())).length;

  const stats = [
    { label: "Active Restaurants", value: activeRestaurants, icon: Store, color: "text-accent", onClick: () => navigate("/admin/restaurants") },
    { label: "Pending Approval", value: pendingRestaurants, icon: AlertTriangle, color: "text-primary", onClick: () => navigate("/admin/restaurants") },
    { label: "Active Students", value: activeStudents, icon: GraduationCap, color: "text-accent", onClick: () => navigate("/admin/students") },
    { label: "Total Revenue", value: `€${totalRevenue.toLocaleString()}`, icon: TrendingUp, color: "text-accent", onClick: () => navigate("/admin/transactions") },
    { label: "Failed Transactions", value: failedTx, icon: ArrowLeftRight, color: "text-destructive", onClick: () => navigate("/admin/transactions") },
    { label: "Active Coupons", value: activeCoupons, icon: Ticket, color: "text-primary", onClick: () => navigate("/admin/coupons") },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Platform overview and key metrics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <Card
            key={stat.label}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={stat.onClick}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-xl bg-secondary ${stat.color}`}>
                  <stat.icon size={20} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {transactions.slice(0, 5).map((tx) => (
              <div key={tx.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${tx.status === "completed" ? "bg-accent" : tx.status === "failed" ? "bg-destructive" : "bg-primary"}`} />
                  <div>
                    <p className="text-sm font-medium">{tx.studentName}</p>
                    <p className="text-xs text-muted-foreground">{tx.type.replace("_", " ")} · {tx.restaurantName}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">€{tx.amount.toFixed(2)}</p>
                  <p className="text-[10px] text-muted-foreground">{tx.date}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Restaurants */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Restaurants</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {restaurants.slice(0, 4).map((r) => (
                <div key={r.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium">{r.name}</p>
                    <p className="text-xs text-muted-foreground">{r.cuisine} · {r.address}, {r.city}</p>
                  </div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${r.status === "active" ? "bg-accent/10 text-accent" : r.status === "suspended" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {students.slice(0, 4).map((s) => (
                <div key={s.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.university} · {s.studentId}</p>
                  </div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${s.status === "active" ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"}`}>
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
