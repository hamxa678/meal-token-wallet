import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { formatDay, formatWhen, must } from "@/lib/platform";

export interface AdminRestaurant {
  id: string;
  name: string;
  email: string;
  address: string;
  city: string;
  cuisine: string;
  vatNumber: string;
  status: "active" | "suspended" | "pending";
  plan: "" | "starter" | "professional" | "enterprise";
  subscriptionStatus: "none" | "trial" | "pending_payment" | "active";
  joinedDate: string;
  totalStudents: number;
  totalRevenue: number;
}

export interface AdminStudent {
  id: string;
  name: string;
  email: string;
  university: string;
  course: string;
  studentId: string;
  status: "active" | "suspended";
  joinedDate: string;
  totalSpent: number;
  currentRestaurant: string | null;
}

export interface AdminTransaction {
  id: string;
  type: "order" | "token_redemption" | "gift";
  studentName: string;
  restaurantName: string;
  amount: number;
  date: string;
  status: "completed" | "failed" | "pending" | "cancelled";
  at: string;
}

export function useAdminRestaurants() {
  return useQuery({
    queryKey: ["admin-restaurants"],
    queryFn: async (): Promise<AdminRestaurant[]> => {
      const [rows, details, stats] = await Promise.all([
        must(supabase.from("restaurants").select("*").order("created_at", { ascending: false }).order("id")),
        must(supabase.from("restaurant_details").select("*")),
        must(supabase.from("admin_restaurant_stats").select("*")),
      ]);
      return rows!.map((r) => {
        const d = details!.find((x) => x.restaurant_id === r.id);
        const s = stats!.find((x) => x.restaurant_id === r.id);
        return {
          id: r.id,
          name: r.name,
          email: d?.email ?? "",
          address: r.address,
          city: r.city,
          cuisine: r.cuisine,
          vatNumber: d?.vat_number ?? "",
          status: r.status as AdminRestaurant["status"],
          plan: (d?.plan ?? "") as AdminRestaurant["plan"],
          subscriptionStatus: (d?.subscription_status ?? "none") as AdminRestaurant["subscriptionStatus"],
          joinedDate: formatDay(r.created_at),
          totalStudents: Number(s?.total_students ?? 0),
          totalRevenue: Number(s?.total_revenue ?? 0),
        };
      });
    },
  });
}

export function useAdminStudents() {
  return useQuery({
    queryKey: ["admin-students"],
    queryFn: async (): Promise<AdminStudent[]> => {
      const [rows, stats] = await Promise.all([
        must(supabase.from("students").select("*").order("created_at", { ascending: false }).order("id")),
        must(supabase.from("admin_student_stats").select("*")),
      ]);
      return rows!.map((s) => {
        const x = stats!.find((t) => t.student_id === s.id);
        return {
          id: s.id,
          name: s.full_name,
          email: s.email,
          university: s.university,
          course: s.course,
          studentId: s.student_code,
          status: s.status as AdminStudent["status"],
          joinedDate: formatDay(s.created_at),
          totalSpent: Number(x?.total_spent ?? 0),
          currentRestaurant: x?.current_restaurants ?? null,
        };
      });
    },
  });
}

/** The latest orders, token redemptions and gifts across the platform. */
export function useAdminTransactions() {
  return useQuery({
    queryKey: ["admin-transactions"],
    queryFn: async (): Promise<AdminTransaction[]> => {
      const [orders, redemptions, gifts, restaurants, students] = await Promise.all([
        must(supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(300)),
        must(supabase.from("redemptions").select("*").order("created_at", { ascending: false }).limit(300)),
        must(supabase.from("ledger").select("*").eq("kind", "gift_sent").order("created_at", { ascending: false }).limit(300)),
        must(supabase.from("restaurants").select("id, name")),
        must(supabase.from("students").select("id, full_name")),
      ]);
      const restaurant = (id: string) => restaurants!.find((r) => r.id === id)?.name ?? "—";
      const student = (id: string) => students!.find((s) => s.id === id)?.full_name ?? "—";
      return [
        ...orders!.map((o) => ({
          id: o.id, type: "order" as const, studentName: o.student_name, restaurantName: restaurant(o.restaurant_id),
          amount: Number(o.total), at: o.created_at,
          status: o.status === "completed" ? ("completed" as const) : o.status === "cancelled" ? ("cancelled" as const) : ("pending" as const),
        })),
        ...redemptions!.map((r) => ({
          id: r.id, type: "token_redemption" as const, studentName: r.student_name, restaurantName: restaurant(r.restaurant_id),
          amount: Number(r.amount), at: r.created_at,
          status: r.status === "success" ? ("completed" as const) : ("failed" as const),
        })),
        ...gifts!.map((g) => ({
          id: g.id, type: "gift" as const, studentName: student(g.student_id), restaurantName: restaurant(g.restaurant_id),
          amount: Math.abs(Number(g.amount)), at: g.created_at, status: "completed" as const,
        })),
      ]
        .sort((a, b) => b.at.localeCompare(a.at))
        .map((t) => ({ ...t, date: formatWhen(t.at) }));
    },
  });
}

export function useAdminCoupons() {
  return useQuery({
    queryKey: ["admin-coupons"],
    queryFn: async () => (await must(supabase.from("coupons").select("*").order("created_at", { ascending: false }).order("id"))) ?? [],
  });
}

export function usePlatformSummary() {
  return useQuery({
    queryKey: ["platform-summary"],
    queryFn: () => must(supabase.from("platform_summary").select("*").single()),
  });
}
