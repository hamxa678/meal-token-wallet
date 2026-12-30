import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Search, ArrowLeft, CreditCard, Users } from "lucide-react";
import { useRestaurantStudents } from "@/hooks/useData";
import { initials } from "@/lib/platform";
import { useCameraScanner, CameraScannerDialog, CameraButton } from "@/components/CameraScanner";

export default function StudentCardsList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const handleScan = useCallback((studentId: string, studentName: string) => {
    setSearch(studentName);
  }, []);

  const scanner = useCameraScanner({ onScan: handleScan });

  const { data: students = [] } = useRestaurantStudents();

  const filtered = students.filter(
    (c) =>
      c.studentName.toLowerCase().includes(search.toLowerCase()) ||
      c.studentId.toLowerCase().includes(search.toLowerCase())
  );

  const activeCards = students.filter((c) => c.status === "active").length;
  const pendingCards = students.filter((c) => c.status === "pending_swap").length;

  return (
    <div className="min-h-screen pb-24">
      <ScrollReveal>
        <div className="px-5 pt-14 pb-2 flex items-center gap-3">
          <button onClick={() => navigate("/r/dashboard")} className="p-2 -ml-2 rounded-xl hover:bg-secondary active:scale-95 transition-all">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">Student Cards</h1>
            <p className="text-sm text-muted-foreground">Current and past students</p>
          </div>
        </div>
      </ScrollReveal>

      {/* Stats */}
      <div className="px-5 grid grid-cols-2 gap-2 mt-3">
        <ScrollReveal delay={40}>
          <div className="rounded-xl bg-card border border-border p-3 text-center">
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <Users size={14} className="text-accent" />
              <span className="text-[10px] text-muted-foreground font-medium">Active</span>
            </div>
            <p className="text-xl font-bold">{activeCards}</p>
          </div>
        </ScrollReveal>
        <ScrollReveal delay={60}>
          <div className="rounded-xl bg-card border border-border p-3 text-center">
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <CreditCard size={14} className="text-primary" />
              <span className="text-[10px] text-muted-foreground font-medium">Pending Swap</span>
            </div>
            <p className="text-xl font-bold">{pendingCards}</p>
          </div>
        </ScrollReveal>
      </div>

      {/* Search */}
      <ScrollReveal delay={80}>
        <div className="px-5 mt-4">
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

      {/* Student List */}
      <div className="px-5 mt-4 space-y-2">
        {filtered.map((card, i) => (
          <ScrollReveal key={card.id} delay={100 + i * 30}>
            <button
              onClick={() => navigate(`/r/students/${card.id}`)}
              className="w-full rounded-xl bg-card border border-border p-4 flex items-center justify-between hover:bg-secondary/50 active:scale-[0.98] transition-all text-left"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-sm font-semibold text-foreground">
                  {initials(card.studentName)}
                </div>
                <div>
                  <p className="text-sm font-medium">{card.studentName}</p>
                  <p className="text-xs text-muted-foreground">{card.studentId}</p>
                  <p className="text-[10px] text-muted-foreground">{card.university}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">€{card.creditBalance.toFixed(2)}</p>
                <p className="text-[10px] text-muted-foreground">credit</p>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full mt-1 inline-block ${card.status === "active" ? "bg-accent/10 text-accent" : card.status === "past" ? "bg-secondary text-muted-foreground" : "bg-primary/10 text-primary"}`}>
                  {card.status === "active" ? "Active" : card.status === "past" ? "Past" : "Pending Swap"}
                </span>
              </div>
            </button>
          </ScrollReveal>
        ))}
        {filtered.length === 0 && (
          <div className="rounded-xl bg-card border border-border p-8 text-center text-sm text-muted-foreground">
            No students found
          </div>
        )}
      </div>

      <CameraScannerDialog {...scanner} />
    </div>
  );
}
