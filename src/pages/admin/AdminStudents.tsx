import { useState } from "react";
import { Search, GraduationCap, Edit2, Ban, CheckCircle2, Eye } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAdminStudents, type AdminStudent } from "@/hooks/useAdminData";
import { errorMessage, initials, must } from "@/lib/platform";

export default function AdminStudents() {
  const queryClient = useQueryClient();
  const { data: students = [] } = useAdminStudents();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "suspended">("all");
  const [editingStudent, setEditingStudent] = useState<AdminStudent | null>(null);
  const [viewingStudent, setViewingStudent] = useState<AdminStudent | null>(null);

  const filtered = students
    .filter((s) => filter === "all" || s.status === filter)
    .filter((s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.studentId.toLowerCase().includes(search.toLowerCase())
    );

  const action = useMutation({
    mutationFn: async (run: () => Promise<void>) => run(),
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => queryClient.invalidateQueries(),
  });

  const toggleStatus = (id: string) => {
    const s = students.find((x) => x.id === id);
    if (!s) return;
    const status = s.status === "active" ? "suspended" : "active";
    action.mutate(async () => {
      await must(supabase.from("students").update({ status }).eq("id", id));
      toast.success(`${s.name} ${status === "active" ? "activated" : "suspended"}`);
    });
  };

  const saveEdit = () => {
    const s = editingStudent;
    if (!s) return;
    const [first, ...rest] = s.name.trim().split(/\s+/);
    action.mutate(async () => {
      await must(supabase.from("students").update({
        full_name: s.name.trim(), first_name: first, last_name: rest.join(" "), email: s.email, university: s.university, course: s.course,
      }).eq("id", s.id));
      toast.success("Student updated");
      setEditingStudent(null);
    });
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Students</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage all registered students</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search by name, email, or ID..." value={search} onChange={(e) => setSearch(e.target.value)} className="rounded-xl pl-9" />
        </div>
        <div className="flex flex-wrap rounded-xl bg-secondary p-1 gap-1">
          {(["all", "active", "suspended"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-2 rounded-lg text-xs font-medium capitalize transition-all ${filter === f ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((s) => (
          <Card key={s.id}>
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 basis-full items-center gap-3 sm:basis-auto sm:flex-1">
                  <div className="shrink-0 w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-sm font-semibold">
                    {initials(s.name)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.email}</p>
                    <p className="text-xs text-muted-foreground">{s.studentId} · {s.university}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${s.status === "active" ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"}`}>{s.status}</span>
                  <button onClick={() => setViewingStudent(s)} className="p-1.5 rounded-lg hover:bg-secondary transition-colors"><Eye size={14} /></button>
                  <button onClick={() => setEditingStudent({ ...s })} className="p-1.5 rounded-lg hover:bg-secondary transition-colors"><Edit2 size={14} /></button>
                  <button onClick={() => toggleStatus(s.id)} className="p-1.5 rounded-lg hover:bg-secondary transition-colors">
                    {s.status === "active" ? <Ban size={14} className="text-destructive" /> : <CheckCircle2 size={14} className="text-accent" />}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 mt-3 pt-3 border-t border-border">
                <div className="text-center">
                  <p className="text-xs font-semibold">€{s.totalSpent.toFixed(0)}</p>
                  <p className="text-[10px] text-muted-foreground">Spent</p>
                </div>
                <div className="text-center">
                  <p className="text-xs font-semibold">{s.course}</p>
                  <p className="text-[10px] text-muted-foreground">Course</p>
                </div>
                <div className="text-center">
                  <p className="text-xs font-semibold">{s.currentRestaurant ?? "—"}</p>
                  <p className="text-[10px] text-muted-foreground">Restaurant</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <Card><CardContent className="p-8 text-center text-sm text-muted-foreground">No students found</CardContent></Card>
        )}
      </div>

      {/* View Dialog */}
      <Dialog open={!!viewingStudent} onOpenChange={(open) => { if (!open) setViewingStudent(null); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Student Details</DialogTitle></DialogHeader>
          {viewingStudent && (
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-xs text-muted-foreground">Name</p><p className="font-medium">{viewingStudent.name}</p></div>
              <div><p className="text-xs text-muted-foreground">Email</p><p className="font-medium">{viewingStudent.email}</p></div>
              <div><p className="text-xs text-muted-foreground">Student ID</p><p className="font-medium">{viewingStudent.studentId}</p></div>
              <div><p className="text-xs text-muted-foreground">University</p><p className="font-medium">{viewingStudent.university}</p></div>
              <div><p className="text-xs text-muted-foreground">Course</p><p className="font-medium">{viewingStudent.course}</p></div>
              <div><p className="text-xs text-muted-foreground">Status</p><p className="font-medium capitalize">{viewingStudent.status}</p></div>
              <div><p className="text-xs text-muted-foreground">Total Spent</p><p className="font-medium">€{viewingStudent.totalSpent.toFixed(2)}</p></div>
              <div><p className="text-xs text-muted-foreground">Current Restaurant</p><p className="font-medium">{viewingStudent.currentRestaurant ?? "None"}</p></div>
              <div><p className="text-xs text-muted-foreground">Joined</p><p className="font-medium">{viewingStudent.joinedDate}</p></div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingStudent} onOpenChange={(open) => { if (!open) setEditingStudent(null); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Edit Student</DialogTitle></DialogHeader>
          {editingStudent && (
            <div className="space-y-3">
              <div><label className="text-xs text-muted-foreground mb-1 block">Name</label><Input value={editingStudent.name} onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })} className="rounded-xl" /></div>
              <div><label className="text-xs text-muted-foreground mb-1 block">Contact email (not sign-in email)</label><Input value={editingStudent.email} onChange={(e) => setEditingStudent({ ...editingStudent, email: e.target.value })} className="rounded-xl" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs text-muted-foreground mb-1 block">University</label><Input value={editingStudent.university} onChange={(e) => setEditingStudent({ ...editingStudent, university: e.target.value })} className="rounded-xl" /></div>
                <div><label className="text-xs text-muted-foreground mb-1 block">Course</label><Input value={editingStudent.course} onChange={(e) => setEditingStudent({ ...editingStudent, course: e.target.value })} className="rounded-xl" /></div>
              </div>
              <Button onClick={saveEdit} className="w-full rounded-xl">Save Changes</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
