import { useParams, useNavigate } from "react-router-dom";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ArrowLeft, CreditCard, Coins, ShoppingBag, Calendar, CheckCircle2, XCircle, ArrowRightLeft } from "lucide-react";
import { useRedemptions, useRestaurantOrders, useRestaurantStudents } from "@/hooks/useData";
import { initials } from "@/lib/platform";

export default function StudentDetailPage() {
  const { studentId } = useParams();
  const navigate = useNavigate();

  const { data: students = [], isPending } = useRestaurantStudents();
  const { data: orders = [] } = useRestaurantOrders();
  const { data: redemptions = [] } = useRedemptions();
  const student = students.find((c) => c.id === studentId);

  if (!student) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">{isPending ? "Loading…" : "Student not found"}</p>
          <button onClick={() => navigate(-1)} className="mt-3 text-sm font-medium text-accent">Go back</button>
        </div>
      </div>
    );
  }

  const recentOrders = orders.filter((o) => o.studentUuid === student.id);
  const recentRedemptions = redemptions.filter((t) => t.studentUuid === student.id);

  const activities = [
    ...recentOrders.map((o) => ({
      id: o.id,
      type: "order" as const,
      description: o.items.map((i) => i.name).join(", "),
      amount: `€${o.total.toFixed(2)}`,
      time: o.time,
      status: o.status,
    })),
    ...recentRedemptions.map((r) => ({
      id: r.id,
      type: "redemption" as const,
      description: `${r.tokenType} token redemption`,
      amount: `€${r.amount.toFixed(2)}`,
      time: r.time,
      status: r.status,
    })),
  ];

  return (
    <div className="min-h-screen pb-24">
      <ScrollReveal>
        <div className="px-5 pt-14 pb-2 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-xl hover:bg-secondary active:scale-95 transition-all">
            <ArrowLeft size={20} />
          </button>
          <h1 className="font-display text-xl font-bold tracking-tight">Student Details</h1>
        </div>
      </ScrollReveal>

      {/* Profile Card */}
      <ScrollReveal delay={60}>
        <div className="mx-5 mt-3 rounded-2xl bg-card border border-border p-5">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-accent/10 flex items-center justify-center text-lg font-bold text-accent">
              {initials(student.studentName)}
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold">{student.studentName}</h2>
              <p className="text-xs text-muted-foreground">{student.studentId}</p>
              <p className="text-xs text-muted-foreground">{student.university} · {student.course}</p>
              <p className="text-xs text-muted-foreground">{student.email}</p>
            </div>
            <span className={`text-[10px] font-medium px-2.5 py-1 rounded-full ${student.status === "active" ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"}`}>
              {student.status === "active" ? "Active" : student.status === "past" ? "Past" : "Pending Swap"}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-5">
            <div className="rounded-xl bg-secondary/50 p-3 text-center">
              <CreditCard size={16} className="mx-auto text-accent mb-1" />
              <p className="text-sm font-bold">€{student.creditBalance.toFixed(2)}</p>
              <p className="text-[10px] text-muted-foreground">Credit</p>
            </div>
            <div className="rounded-xl bg-secondary/50 p-3 text-center">
              <Coins size={16} className="mx-auto text-primary mb-1" />
              <p className="text-sm font-bold">{student.totalTokensRedeemed}</p>
              <p className="text-[10px] text-muted-foreground">Tokens</p>
            </div>
            <div className="rounded-xl bg-secondary/50 p-3 text-center">
              <Calendar size={16} className="mx-auto text-muted-foreground mb-1" />
              <p className="text-xs font-bold">{student.cardDepositedDate}</p>
              <p className="text-[10px] text-muted-foreground">Deposited</p>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Recent Activity */}
      <ScrollReveal delay={120}>
        <div className="px-5 mt-6">
          <h3 className="font-display text-base font-semibold mb-3">Recent Activity</h3>

          {activities.length === 0 ? (
            <div className="rounded-xl bg-card border border-border p-6 text-center text-sm text-muted-foreground">
              No recent activity
            </div>
          ) : (
            <div className="space-y-2">
              {activities.map((act, i) => (
                <ScrollReveal key={act.id} delay={140 + i * 30}>
                  <div className="rounded-xl bg-card border border-border p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      {act.type === "order" ? (
                        <div className="h-8 w-8 rounded-lg bg-accent/10 flex items-center justify-center">
                          <ShoppingBag size={14} className="text-accent" />
                        </div>
                      ) : act.status === "success" ? (
                        <div className="h-8 w-8 rounded-lg bg-accent/10 flex items-center justify-center">
                          <CheckCircle2 size={14} className="text-accent" />
                        </div>
                      ) : (
                        <div className="h-8 w-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                          <XCircle size={14} className="text-destructive" />
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-medium capitalize">{act.type === "order" ? "Order" : "Token Redemption"}</p>
                        <p className="text-xs text-muted-foreground">{act.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{act.amount}</p>
                      <p className="text-[10px] text-muted-foreground">{act.time}</p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </ScrollReveal>
    </div>
  );
}
