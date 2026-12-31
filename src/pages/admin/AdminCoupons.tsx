import { useState } from "react";
import { Plus, Ticket, Edit2, Trash2, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAdminCoupons, useAdminRestaurants } from "@/hooks/useAdminData";
import { errorMessage, italianToday, must } from "@/lib/platform";

interface CouponForm {
  code: string;
  description: string;
  discountPercent: number;
  applicableTo: "all" | "specific";
  restaurantIds: string[];
  validFrom: string;
  validUntil: string;
  maxUsage: number | null;
  status: "active" | "disabled";
}

const emptyCoupon: CouponForm = {
  code: "",
  description: "",
  discountPercent: 10,
  applicableTo: "all",
  restaurantIds: [],
  validFrom: "",
  validUntil: "",
  maxUsage: 100,
  status: "active",
};

export default function AdminCoupons() {
  const queryClient = useQueryClient();
  const { data: rows = [] } = useAdminCoupons();
  const { data: restaurants = [] } = useAdminRestaurants();
  const coupons = rows.map((c) => ({
    id: c.id,
    code: c.code,
    description: c.description,
    discountPercent: c.discount_percent,
    applicableTo: c.applicable_to as CouponForm["applicableTo"],
    restaurantIds: c.restaurant_ids,
    validFrom: c.valid_from ?? "",
    validUntil: c.valid_until ?? "",
    usageCount: c.usage_count,
    maxUsage: c.max_usage,
    status: c.status as CouponForm["status"],
    shownStatus: c.status === "active" && c.valid_until && c.valid_until < italianToday() ? "expired" : c.status,
  }));
  type Coupon = (typeof coupons)[number];

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyCoupon);

  const resetForm = () => { setForm({ ...emptyCoupon }); setEditingId(null); setShowForm(false); };

  const startEdit = (c: Coupon) => {
    setEditingId(c.id);
    setForm({ code: c.code, description: c.description, discountPercent: c.discountPercent, applicableTo: c.applicableTo, restaurantIds: [...c.restaurantIds], validFrom: c.validFrom, validUntil: c.validUntil, maxUsage: c.maxUsage, status: c.status });
    setShowForm(true);
  };

  const handleSave = () => {
    if (!form.code.trim() || !form.description.trim()) { toast.error("Code and description required"); return; }
    if (form.discountPercent < 1 || form.discountPercent > 100) { toast.error("Discount must be 1-100%"); return; }

    const values = {
      code: form.code.trim().toUpperCase(),
      description: form.description.trim(),
      discount_percent: Math.round(form.discountPercent),
      applicable_to: form.applicableTo,
      restaurant_ids: form.restaurantIds,
      valid_from: form.validFrom || null,
      valid_until: form.validUntil || null,
      max_usage: form.maxUsage || null,
      status: form.status,
    };
    action.mutate(async () => {
      await must(editingId ? supabase.from("coupons").update(values).eq("id", editingId) : supabase.from("coupons").insert(values));
      toast.success(editingId ? "Coupon updated" : "Coupon created");
      resetForm();
    });
  };

  const action = useMutation({
    mutationFn: async (run: () => Promise<void>) => run(),
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => queryClient.invalidateQueries(),
  });

  const deleteCoupon = (id: string) =>
    action.mutate(async () => {
      await must(supabase.from("coupons").delete().eq("id", id));
      toast.success("Coupon deleted");
    });

  const toggleRestaurant = (rId: string) => {
    setForm((f) => ({
      ...f,
      restaurantIds: f.restaurantIds.includes(rId)
        ? f.restaurantIds.filter((id) => id !== rId)
        : [...f.restaurantIds, rId],
    }));
  };

  const statusColors: Record<string, string> = {
    active: "bg-accent/10 text-accent",
    expired: "bg-muted text-muted-foreground",
    disabled: "bg-destructive/10 text-destructive",
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Coupons & Promotions</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage promotional coupons for restaurant subscriptions</p>
        </div>
        <Button onClick={() => { if (showForm) resetForm(); else setShowForm(true); }} variant={showForm ? "outline" : "default"} className="rounded-xl gap-1.5">
          {showForm ? <X size={14} /> : <Plus size={14} />}
          {showForm ? "Cancel" : "New Coupon"}
        </Button>
      </div>

      {/* Form */}
      {showForm && (
        <Card>
          <CardContent className="p-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{editingId ? "Edit Coupon" : "Create Coupon"}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label className="text-xs text-muted-foreground mb-1 block">Code</label><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="e.g. SUMMER50" className="rounded-xl font-mono" /></div>
              <div><label className="text-xs text-muted-foreground mb-1 block">Discount %</label><Input type="number" min={1} max={100} value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })} className="rounded-xl" /></div>
            </div>
            <div><label className="text-xs text-muted-foreground mb-1 block">Description</label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe this promotion..." className="rounded-xl" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs text-muted-foreground mb-1 block">Valid From</label><Input type="date" value={form.validFrom} onChange={(e) => setForm({ ...form, validFrom: e.target.value })} className="rounded-xl" /></div>
              <div><label className="text-xs text-muted-foreground mb-1 block">Valid Until</label><Input type="date" value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} className="rounded-xl" /></div>
            </div>
            <div><label className="text-xs text-muted-foreground mb-1 block">Max Usage</label><Input type="number" min={1} value={form.maxUsage ?? ""} placeholder="No limit" onChange={(e) => setForm({ ...form, maxUsage: e.target.value ? Number(e.target.value) : null })} className="rounded-xl" /></div>

            {/* Applicable To */}
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Applicable To</label>
              <div className="flex flex-wrap rounded-xl bg-secondary p-1 gap-1">
                <button onClick={() => setForm({ ...form, applicableTo: "all", restaurantIds: [] })} className={`flex-1 rounded-lg py-2 text-xs font-medium transition-all ${form.applicableTo === "all" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>All Restaurants</button>
                <button onClick={() => setForm({ ...form, applicableTo: "specific" })} className={`flex-1 rounded-lg py-2 text-xs font-medium transition-all ${form.applicableTo === "specific" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>Specific Restaurants</button>
              </div>
            </div>

            {form.applicableTo === "specific" && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Select restaurants:</p>
                <div className="flex flex-wrap gap-2">
                  {restaurants.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => toggleRestaurant(r.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${form.restaurantIds.includes(r.id) ? "bg-primary/10 text-primary border-primary/30" : "border-border text-muted-foreground hover:bg-secondary"}`}
                    >
                      {r.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <Button onClick={handleSave} className="w-full rounded-xl">{editingId ? "Update Coupon" : "Create Coupon"}</Button>
          </CardContent>
        </Card>
      )}

      {/* Coupon List */}
      <div className="space-y-3">
        {coupons.map((c) => (
          <Card key={c.id}>
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Ticket size={18} className="text-primary" />
                  </div>
                  <div>
                    <div className="flex shrink-0 items-center gap-2">
                      <p className="text-sm font-bold font-mono">{c.code}</p>
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${statusColors[c.shownStatus]}`}>{c.shownStatus}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{c.description}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    onClick={() => action.mutate(async () => { await must(supabase.from("coupons").update({ status: c.status === "active" ? "disabled" : "active" }).eq("id", c.id)); })}
                    className="rounded-lg px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-secondary"
                  >
                    {c.status === "active" ? "Disable" : "Enable"}
                  </button>
                  <button onClick={() => startEdit(c)} className="p-1.5 rounded-lg hover:bg-secondary transition-colors"><Edit2 size={14} /></button>
                  <button onClick={() => deleteCoupon(c.id)} className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-destructive"><Trash2 size={14} /></button>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 pt-3 border-t border-border">
                <div className="text-center">
                  <p className="text-xs font-bold text-primary">{c.discountPercent}%</p>
                  <p className="text-[10px] text-muted-foreground">Discount</p>
                </div>
                <div className="text-center">
                  <p className="text-xs font-semibold">{c.usageCount}/{c.maxUsage ?? "∞"}</p>
                  <p className="text-[10px] text-muted-foreground">Used</p>
                </div>
                <div className="text-center">
                  <p className="text-xs font-semibold capitalize">{c.applicableTo}</p>
                  <p className="text-[10px] text-muted-foreground">Scope</p>
                </div>
                <div className="text-center">
                  <p className="text-xs font-semibold">{c.validUntil || "Never"}</p>
                  <p className="text-[10px] text-muted-foreground">Expires</p>
                </div>
              </div>
              {c.applicableTo === "specific" && c.restaurantIds.length > 0 && (
                <div className="mt-2 pt-2 border-t border-border">
                  <p className="text-[10px] text-muted-foreground mb-1">Applicable to:</p>
                  <div className="flex flex-wrap gap-1">
                    {c.restaurantIds.map((rId) => {
                      const r = restaurants.find((r) => r.id === rId);
                      return r ? <span key={rId} className="text-[10px] bg-secondary px-2 py-0.5 rounded-full">{r.name}</span> : null;
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
