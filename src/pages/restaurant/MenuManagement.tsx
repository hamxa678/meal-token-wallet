import { useState } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Plus, Trash2, Edit2, Check, X } from "lucide-react";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useMenu } from "@/hooks/useData";
import { errorMessage, must } from "@/lib/platform";

interface MenuItem {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
}

export default function MenuManagement() {
  const { restaurant } = useAuth();
  const queryClient = useQueryClient();
  const { data: items = [] } = useMenu(restaurant?.id);
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", price: "", description: "", category: "" });

  const categories = [...new Set(items.map((i) => i.category))];
  const inputClass = "w-full rounded-xl border border-border bg-card py-2.5 px-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring";

  const action = useMutation({
    mutationFn: async (run: () => Promise<void>) => run(),
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["menu"] }),
  });

  const fields = () => ({
    name: form.name.trim(),
    price: parseFloat(form.price),
    description: form.description.trim(),
    category: form.category.trim(),
  });
  const valid = () => {
    const f = fields();
    if (!f.name || !(f.price > 0) || !f.category) { toast.error("Fill all required fields"); return false; }
    return true;
  };

  const handleAdd = () => {
    if (!valid()) return;
    action.mutate(async () => {
      await must(supabase.from("menu_items").insert({ ...fields(), restaurant_id: restaurant!.id }));
      toast.success(`"${fields().name}" added to menu`);
      setForm({ name: "", price: "", description: "", category: "" });
      setShowAdd(false);
    });
  };

  const handleDelete = (id: string) => {
    action.mutate(async () => {
      await must(supabase.from("menu_items").delete().eq("id", id));
      toast.success("Item removed from menu");
    });
  };

  const startEdit = (item: MenuItem) => {
    setEditId(item.id);
    setForm({ name: item.name, price: String(item.price), description: item.description, category: item.category });
  };

  const saveEdit = () => {
    if (!valid()) return;
    action.mutate(async () => {
      await must(supabase.from("menu_items").update(fields()).eq("id", editId!));
      setEditId(null);
      setForm({ name: "", price: "", description: "", category: "" });
      toast.success("Item updated");
    });
  };

  return (
    <div className="min-h-screen pb-24">
      <ScrollReveal>
        <div className="px-5 pt-14 pb-2 flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold tracking-tight">Menu</h1>
          <button onClick={() => { setShowAdd(!showAdd); setEditId(null); }} className="flex items-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-semibold text-accent-foreground active:scale-95 transition-transform">
            <Plus size={14} /> Add Item
          </button>
        </div>
      </ScrollReveal>

      {/* Add / Edit Form */}
      {(showAdd || editId) && (
        <ScrollReveal>
          <div className="mx-5 mt-3 rounded-2xl bg-card border border-border p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{editId ? "Edit Item" : "New Item"}</p>
            <input aria-label="Item name *" placeholder="Item name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
            <div className="grid grid-cols-2 gap-3">
              <input type="number" step="0.5" aria-label="Price (€) *" placeholder="Price (€) *" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={inputClass} />
              <input aria-label="Category *" placeholder="Category *" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass} />
            </div>
            <input aria-label="Description (optional)" placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />
            <div className="flex gap-2">
              <button onClick={editId ? saveEdit : handleAdd} className="flex-1 rounded-xl bg-accent py-2.5 text-sm font-semibold text-accent-foreground active:scale-[0.97] transition-transform">
                {editId ? "Save Changes" : "Add to Menu"}
              </button>
              <button onClick={() => { setShowAdd(false); setEditId(null); setForm({ name: "", price: "", description: "", category: "" }); }} className="rounded-xl bg-secondary px-4 py-2.5 text-sm font-medium text-muted-foreground active:scale-95 transition-transform">
                Cancel
              </button>
            </div>
          </div>
        </ScrollReveal>
      )}

      {items.length === 0 && !showAdd && (
        <p className="px-5 py-10 text-center text-sm text-muted-foreground">Your menu is empty. Add your first item.</p>
      )}

      {/* Items by Category */}
      {categories.map((cat, ci) => (
        <ScrollReveal key={cat} delay={60 + ci * 40}>
          <div className="px-5 mt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">{cat}</p>
            <div className="space-y-2">
              {items.filter((i) => i.category === cat).map((item) => (
                <div key={item.id} className="rounded-xl bg-card border border-border p-3 flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.name}</p>
                    {item.description && <p className="text-xs text-muted-foreground truncate">{item.description}</p>}
                  </div>
                  <div className="flex items-center gap-2 ml-3">
                    <span className="text-sm font-semibold whitespace-nowrap">€{item.price.toFixed(2)}</span>
                    <button aria-label={`Edit ${item.name}`} onClick={() => startEdit(item)} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground active:scale-90 transition-all">
                      <Edit2 size={14} />
                    </button>
                    <button aria-label={`Delete ${item.name}`} onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive active:scale-90 transition-all">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      ))}
    </div>
  );
}
