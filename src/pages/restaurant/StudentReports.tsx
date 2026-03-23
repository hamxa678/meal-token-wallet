import { ScrollReveal } from "@/components/ScrollReveal";
import { mockStudentReports } from "@/data/restaurantMock";

export default function StudentReports() {
  const totalSpent = mockStudentReports.reduce((s, r) => s + r.totalSpent, 0);
  const totalOrders = mockStudentReports.reduce((s, r) => s + r.totalOrders, 0);

  return (
    <div className="min-h-screen pb-24">
      <ScrollReveal>
        <div className="px-5 pt-14 pb-2">
          <h1 className="font-display text-2xl font-bold tracking-tight">Student Reports</h1>
          <p className="text-sm text-muted-foreground mt-1">Overview of all student activity</p>
        </div>
      </ScrollReveal>

      {/* Summary */}
      <div className="px-5 grid grid-cols-2 gap-3 mt-3">
        <ScrollReveal delay={60}>
          <div className="rounded-xl bg-card border border-border p-4 text-center">
            <p className="text-xl font-bold">€{totalSpent.toFixed(0)}</p>
            <p className="text-xs text-muted-foreground">Total Spent</p>
          </div>
        </ScrollReveal>
        <ScrollReveal delay={80}>
          <div className="rounded-xl bg-card border border-border p-4 text-center">
            <p className="text-xl font-bold">{totalOrders}</p>
            <p className="text-xs text-muted-foreground">Total Orders</p>
          </div>
        </ScrollReveal>
      </div>

      {/* Student Table */}
      <ScrollReveal delay={120}>
        <div className="px-5 mt-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">All Students</p>
          <div className="space-y-2">
            {mockStudentReports.map((report) => (
              <div key={report.studentId} className="rounded-xl bg-card border border-border p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-secondary flex items-center justify-center text-xs font-semibold">
                      {report.studentName.split(" ").map(n => n[0]).join("")}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{report.studentName}</p>
                      <p className="text-xs text-muted-foreground">{report.studentId}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">€{report.creditBalance.toFixed(2)}</p>
                    <p className="text-[10px] text-muted-foreground">balance</p>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2 mt-2 pt-2 border-t border-border">
                  <div className="text-center">
                    <p className="text-xs font-semibold">€{report.totalSpent.toFixed(0)}</p>
                    <p className="text-[10px] text-muted-foreground">Spent</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-semibold">{report.totalTokensRedeemed}</p>
                    <p className="text-[10px] text-muted-foreground">Tokens</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-semibold">{report.totalOrders}</p>
                    <p className="text-[10px] text-muted-foreground">Orders</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-semibold">{report.lastVisit}</p>
                    <p className="text-[10px] text-muted-foreground">Last Visit</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
