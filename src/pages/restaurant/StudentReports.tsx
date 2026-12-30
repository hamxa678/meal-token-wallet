import { useState, useCallback } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Search } from "lucide-react";
import { useRestaurantStudents } from "@/hooks/useData";
import { initials } from "@/lib/platform";
import { useCameraScanner, CameraScannerDialog, CameraButton } from "@/components/CameraScanner";

export default function StudentReports() {
  const [search, setSearch] = useState("");

  const handleScan = useCallback((studentId: string, studentName: string) => {
    setSearch(studentName);
  }, []);

  const scanner = useCameraScanner({ onScan: handleScan });

  const { data: students = [] } = useRestaurantStudents();

  const filtered = students.filter(
    (r) =>
      r.studentName.toLowerCase().includes(search.toLowerCase()) ||
      r.studentId.toLowerCase().includes(search.toLowerCase())
  );

  const totalSpent = filtered.reduce((s, r) => s + r.totalSpent, 0);
  const totalOrders = filtered.reduce((s, r) => s + r.totalOrders, 0);

  return (
    <div className="min-h-screen pb-24">
      <ScrollReveal>
        <div className="px-5 pt-14 pb-2">
          <h1 className="font-display text-2xl font-bold tracking-tight">Student Reports</h1>
          <p className="text-sm text-muted-foreground mt-1">Overview of all student activity</p>
        </div>
      </ScrollReveal>

      {/* Search */}
      <ScrollReveal delay={40}>
        <div className="px-5 mt-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by name or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-border bg-card pl-9 pr-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <CameraButton onClick={scanner.startCamera} />
          </div>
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
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            {search ? `Results (${filtered.length})` : "All Students"}
          </p>
          <div className="space-y-2">
            {filtered.map((report) => (
              <div key={report.id} className="rounded-xl bg-card border border-border p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-secondary flex items-center justify-center text-xs font-semibold">
                      {initials(report.studentName)}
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
            {filtered.length === 0 && (
              <div className="rounded-xl bg-card border border-border p-8 text-center text-sm text-muted-foreground">
                No students found
              </div>
            )}
          </div>
        </div>
      </ScrollReveal>

      <CameraScannerDialog {...scanner} />
    </div>
  );
}
