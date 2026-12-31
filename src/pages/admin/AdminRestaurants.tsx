import { useState } from "react";
import { Search, Store, Edit2, Ban, CheckCircle2, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAdminRestaurants, type AdminRestaurant } from "@/hooks/useAdminData";
import { errorMessage, must } from "@/lib/platform";

export default function AdminRestaurants() {
  const queryClient = useQueryClient();
  const { data: restaurants = [] } = useAdminRestaurants();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "suspended" | "pending">("all");
  const [editingRestaurant, setEditingRestaurant] = useState<AdminRestaurant | null>(null);
  const [viewingRestaurant, setViewingRestaurant] = useState<AdminRestaurant | null>(null);

  const filtered = restaurants
    .filter((r) => filter === "all" || r.status === filter)
    .filter((r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.email.toLowerCase().includes(search.toLowerCase())
    );

  const action = useMutation({
    mutationFn: async (run: () => Promise<void>) => run(),
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => queryClient.invalidateQueries(),
  });

  const toggleStatus = (id: string) => {
    const r = restaurants.find((x) => x.id === id);
    if (!r) return;
    const status = r.status === "active" ? "suspended" : "active";
    action.mutate(async () => {
      await must(supabase.from("restaurants").update({ status }).eq("id", id));
      toast.success(`${r.name} ${status === "active" ? "activated" : "suspended"}`);
    });
  };

  const saveEdit = () => {
    const r = editingRestaurant;
    if (!r) return;
    action.mutate(async () => {
      await must(supabase.from("restaurants").update({ name: r.name, address: r.address, city: r.city, cuisine: r.cuisine }).eq("id", r.id));
      await must(supabase.from("restaurant_details").update({
        email: r.email, vat_number: r.vatNumber, plan: r.plan || null, subscription_status: r.subscriptionStatus,
      }).eq("restaurant_id", r.id));
      toast.success("Restaurant updated");
      setEditingRestaurant(null);
    });
  };

  const statusColors: Record<string, string> = {
    active: "bg-accent/10 text-accent",
    suspended: "bg-destructive/10 text-destructive",
    pending: "bg-primary/10 text-primary",
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Restaurants</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage all registered restaurants</p>
      </div>

      {/* Filter + Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} className="rounded-xl pl-9" />
        </div>
        <div className="flex flex-wrap rounded-xl bg-secondary p-1 gap-1">
          {(["all", "active", "suspended", "pending"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-2 rounded-lg text-xs font-medium capitalize transition-all ${filter === f ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Restaurant List */}
      <div className="space-y-3">
        {filtered.map((r) => (
          <Card key={r.id}>
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 basis-full items-center gap-3 sm:basis-auto sm:flex-1">
                  <div className="shrink-0 w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                    <Store size={18} className="text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{r.name}</p>
                    <p className="text-xs text-muted-foreground">{r.email}</p>
                    <p className="text-xs text-muted-foreground">{r.cuisine} · {r.address}, {r.city}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${statusColors[r.status]}`}>{r.status}</span>
                  <button onClick={() => setViewingRestaurant(r)} className="p-1.5 rounded-lg hover:bg-secondary transition-colors" title="View"><Eye size={14} /></button>
                  <button onClick={() => setEditingRestaurant({ ...r })} className="p-1.5 rounded-lg hover:bg-secondary transition-colors" title="Edit"><Edit2 size={14} /></button>
                  <button onClick={() => toggleStatus(r.id)} className="p-1.5 rounded-lg hover:bg-secondary transition-colors" title={r.status === "active" ? "Suspend" : "Activate"}>
                    {r.status === "active" ? <Ban size={14} className="text-destructive" /> : <CheckCircle2 size={14} className="text-accent" />}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 mt-3 pt-3 border-t border-border">
                <div className="text-center">
                  <p className="text-xs font-semibold">{r.totalStudents}</p>
                  <p className="text-[10px] text-muted-foreground">Students</p>
                </div>
                <div className="text-center">
                  <p className="text-xs font-semibold">€{r.totalRevenue.toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground">Revenue</p>
                </div>
                <div className="text-center">
                  <p className="text-xs font-semibold capitalize">{r.plan || "none"}{r.subscriptionStatus !== "none" && ` · ${r.subscriptionStatus.replace("_", " ")}`}</p>
                  <p className="text-[10px] text-muted-foreground">Plan</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <Card><CardContent className="p-8 text-center text-sm text-muted-foreground">No restaurants found</CardContent></Card>
        )}
      </div>

      {/* View Dialog */}
      <Dialog open={!!viewingRestaurant} onOpenChange={(open) => { if (!open) setViewingRestaurant(null); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Restaurant Details</DialogTitle></DialogHeader>
          {viewingRestaurant && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-xs text-muted-foreground">Name</p><p className="font-medium">{viewingRestaurant.name}</p></div>
                <div><p className="text-xs text-muted-foreground">Email</p><p className="font-medium">{viewingRestaurant.email}</p></div>
                <div><p className="text-xs text-muted-foreground">Address</p><p className="font-medium">{viewingRestaurant.address}, {viewingRestaurant.city}</p></div>
                <div><p className="text-xs text-muted-foreground">Cuisine</p><p className="font-medium">{viewingRestaurant.cuisine}</p></div>
                <div><p className="text-xs text-muted-foreground">VAT</p><p className="font-medium">{viewingRestaurant.vatNumber}</p></div>
                <div><p className="text-xs text-muted-foreground">Status</p><p className="font-medium capitalize">{viewingRestaurant.status}</p></div>
                <div><p className="text-xs text-muted-foreground">Plan</p><p className="font-medium capitalize">{viewingRestaurant.plan || "none"} · {viewingRestaurant.subscriptionStatus.replace("_", " ")}</p></div>
                <div><p className="text-xs text-muted-foreground">Joined</p><p className="font-medium">{viewingRestaurant.joinedDate}</p></div>
                <div><p className="text-xs text-muted-foreground">Students</p><p className="font-medium">{viewingRestaurant.totalStudents}</p></div>
                <div><p className="text-xs text-muted-foreground">Revenue</p><p className="font-medium">€{viewingRestaurant.totalRevenue.toLocaleString()}</p></div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingRestaurant} onOpenChange={(open) => { if (!open) setEditingRestaurant(null); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Edit Restaurant</DialogTitle></DialogHeader>
          {editingRestaurant && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Name</label>
                <Input value={editingRestaurant.name} onChange={(e) => setEditingRestaurant({ ...editingRestaurant, name: e.target.value })} className="rounded-xl" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Contact email (not sign-in email)</label>
                <Input value={editingRestaurant.email} onChange={(e) => setEditingRestaurant({ ...editingRestaurant, email: e.target.value })} className="rounded-xl" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Address</label>
                <Input value={editingRestaurant.address} onChange={(e) => setEditingRestaurant({ ...editingRestaurant, address: e.target.value })} className="rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Cuisine</label>
                  <Input value={editingRestaurant.cuisine} onChange={(e) => setEditingRestaurant({ ...editingRestaurant, cuisine: e.target.value })} className="rounded-xl" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">VAT Number</label>
                  <Input value={editingRestaurant.vatNumber} onChange={(e) => setEditingRestaurant({ ...editingRestaurant, vatNumber: e.target.value })} className="rounded-xl" />
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">City</label>
                <Input value={editingRestaurant.city} onChange={(e) => setEditingRestaurant({ ...editingRestaurant, city: e.target.value })} className="rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Subscription Plan</label>
                  <select
                    value={editingRestaurant.plan}
                    onChange={(e) => setEditingRestaurant({ ...editingRestaurant, plan: e.target.value as AdminRestaurant["plan"] })}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">None</option>
                    <option value="starter">Starter</option>
                    <option value="professional">Professional</option>
                    <option value="enterprise">Enterprise</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Subscription Status</label>
                  <select
                    value={editingRestaurant.subscriptionStatus}
                    onChange={(e) => setEditingRestaurant({ ...editingRestaurant, subscriptionStatus: e.target.value as AdminRestaurant["subscriptionStatus"] })}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="none">Not subscribed</option>
                    <option value="trial">Free trial</option>
                    <option value="pending_payment">Waiting for payment</option>
                    <option value="active">Paid</option>
                  </select>
                </div>
              </div>
              <Button onClick={saveEdit} className="w-full rounded-xl">Save Changes</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
