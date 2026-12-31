import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { TransactionData } from "@/components/TransactionRow";
import type { RestaurantData } from "@/components/RestaurantCard";
import { capitalize, coverImage, euro, formatDay, formatWhen, italianToday, mealWindowsFromSettings, must } from "@/lib/platform";

export type Restaurant = RestaurantData & { address: string; status: string };

export function useRestaurants() {
  return useQuery({
    queryKey: ["restaurants"],
    queryFn: async (): Promise<Restaurant[]> => {
      const rows = await must(supabase.from("restaurants").select("*").eq("status", "active").order("name").order("id"));
      return rows!.map((r) => ({
        id: r.id,
        name: r.name,
        cuisine: capitalize(r.cuisine),
        address: `${r.address}, ${r.city}`,
        status: r.status,
        image: coverImage(r.cuisine),
      }));
    },
  });
}

export function useSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: () => must(supabase.from("platform_settings").select("*").single()),
  });
}

export type CreditedRestaurant = Restaurant & {
  creditBalance: number;
  cardActive: boolean;
  cardDepositedDate: string | null;
};

/** Everything a student's screens show about their money. */
export function useWallet() {
  const { student } = useAuth();
  const { data: restaurants = [] } = useRestaurants();
  const { data: settings } = useSettings();

  const query = useQuery({
    queryKey: ["wallet", student?.id],
    enabled: !!student,
    queryFn: async () => {
      const id = student!.id;
      const [balances, placements, ledger, failed, today] = await Promise.all([
        must(supabase.from("balances").select("*").eq("student_id", id)),
        must(supabase.from("card_placements").select("*").eq("student_id", id)),
        must(supabase.from("ledger").select("*").eq("student_id", id).order("created_at", { ascending: false }).order("id").limit(200)),
        must(supabase.from("redemptions").select("*").eq("student_id", id).eq("status", "failed").order("created_at", { ascending: false }).limit(100)),
        must(supabase.from("redemptions").select("token_type").eq("student_id", id).eq("status", "success").eq("token_date", italianToday())),
      ]);
      return { balances: balances!, placements: placements!, ledger: ledger!, failed: failed!, today: today! };
    },
  });

  const balanceOf = (restaurantId: string) =>
    Number(query.data?.balances.find((b) => b.restaurant_id === restaurantId)?.balance ?? 0);

  const credited: CreditedRestaurant[] = restaurants
    .map((r) => {
      const card = query.data?.placements.find((p) => p.restaurant_id === r.id);
      return {
        ...r,
        creditBalance: balanceOf(r.id),
        cardActive: !!card?.active,
        cardDepositedDate: card?.active ? formatDay(card.deposited_at) : null,
      };
    })
    .filter((r) => r.cardActive || r.creditBalance > 0);

  const nameOf = (restaurantId: string) => restaurants.find((r) => r.id === restaurantId)?.name;

  const activity: (TransactionData & { restaurantId: string; at: string })[] = [
    ...(query.data?.ledger ?? []).map((l) => ({
      id: l.id,
      type: l.kind === "tip_received" ? ("gift_received" as const) : (l.kind as TransactionData["type"]),
      description: l.description,
      amount: euro(Math.abs(Number(l.amount))),
      date: formatWhen(l.created_at),
      restaurant: nameOf(l.restaurant_id),
      restaurantId: l.restaurant_id,
      at: l.created_at,
    })),
    ...(query.data?.failed ?? []).map((f) => ({
      id: f.id,
      type: "redemption_failed" as const,
      description: `${capitalize(f.token_type)} token redemption failed`,
      amount: euro(Number(f.amount)),
      date: formatWhen(f.created_at),
      restaurant: nameOf(f.restaurant_id),
      restaurantId: f.restaurant_id,
      failureMessage: f.failure_reason ?? "No reason given.",
      at: f.created_at,
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  const used = (type: "lunch" | "dinner") => !!query.data?.today.some((t) => t.token_type === type);

  return {
    ...query,
    restaurants,
    credited,
    activity,
    balanceOf,
    totalCredit: (query.data?.balances ?? []).reduce((s, b) => s + Number(b.balance), 0),
    lunchUsed: used("lunch"),
    dinnerUsed: used("dinner"),
    lunchPrice: Number(settings?.lunch_token_price ?? 0),
    dinnerPrice: Number(settings?.dinner_token_price ?? 0),
    windows: mealWindowsFromSettings(settings),
  };
}

export function useMenu(restaurantId: string | undefined) {
  return useQuery({
    queryKey: ["menu", restaurantId],
    enabled: !!restaurantId,
    queryFn: async () => {
      const rows = await must(
        supabase.from("menu_items").select("*").eq("restaurant_id", restaurantId!).order("category").order("name").order("id"),
      );
      return rows!.map((m) => ({ ...m, price: Number(m.price) }));
    },
  });
}

/** Students the signed-in restaurant has dealt with, with their figures there. */
export function useRestaurantStudents() {
  const { restaurant } = useAuth();
  return useQuery({
    queryKey: ["restaurant-students", restaurant?.id],
    enabled: !!restaurant,
    queryFn: async () => {
      const rows = await must(
        supabase.from("restaurant_students").select("*").eq("restaurant_id", restaurant!.id).order("full_name").order("student_id"),
      );
      return rows!.map((r) => ({
        id: r.student_id!,
        studentId: r.student_code!,
        studentName: r.full_name!,
        university: r.university!,
        course: r.course!,
        email: r.email!,
        cardActive: !!r.card_active,
        status: !r.card_active ? ("past" as const) : r.pending_swap ? ("pending_swap" as const) : ("active" as const),
        cardDepositedDate: r.deposited_at ? formatDay(r.deposited_at) : "—",
        creditBalance: Number(r.balance),
        totalSpent: Number(r.total_spent),
        totalTokensRedeemed: Number(r.tokens_redeemed),
        totalOrders: Number(r.total_orders),
        lastVisit: r.last_visit ? formatWhen(r.last_visit).split(",")[0] : "—",
      }));
    },
  });
}

export function useRestaurantOrders() {
  const { restaurant } = useAuth();
  return useQuery({
    queryKey: ["restaurant-orders", restaurant?.id],
    enabled: !!restaurant,
    queryFn: async () => {
      const rows = await must(
        supabase.from("orders").select("*").eq("restaurant_id", restaurant!.id).order("created_at", { ascending: false }).limit(200),
      );
      return rows!.map((o) => ({
        id: o.id,
        studentUuid: o.student_id,
        studentName: o.student_name,
        items: o.items as { name: string; qty: number; price: number }[],
        total: Number(o.total),
        splitWith: o.split_with.length ? o.split_with : undefined,
        status: o.status as "new" | "preparing" | "ready" | "completed" | "cancelled",
        time: formatWhen(o.created_at),
        paymentMethod: "credit" as const,
        buddyDelivery: o.buddy_name
          ? { buddyName: o.buddy_name, verificationCode: o.buddy_code ?? "", verified: o.buddy_verified, deliveryTip: Number(o.tip) }
          : undefined,
      }));
    },
  });
}

export function useRedemptions() {
  const { restaurant } = useAuth();
  return useQuery({
    queryKey: ["redemptions", restaurant?.id],
    enabled: !!restaurant,
    queryFn: async () => {
      const rows = await must(
        supabase.from("redemptions").select("*").eq("restaurant_id", restaurant!.id).order("created_at", { ascending: false }).limit(200),
      );
      return rows!.map((r) => ({
        id: r.id,
        studentUuid: r.student_id,
        studentId: r.student_code,
        studentName: r.student_name,
        tokenType: r.token_type as "lunch" | "dinner",
        amount: Number(r.amount),
        time: formatWhen(r.created_at),
        tokenDate: r.token_date,
        status: r.status as "success" | "failed",
        failureReason: r.failure_reason ?? undefined,
      }));
    },
  });
}

export function useCardRequests() {
  const { restaurant } = useAuth();
  const { data: restaurants = [] } = useRestaurants();
  const query = useQuery({
    queryKey: ["card-requests", restaurant?.id],
    enabled: !!restaurant,
    queryFn: () =>
      must(
        supabase.from("card_requests").select("*")
          .or(`restaurant_id.eq.${restaurant!.id},from_restaurant_id.eq.${restaurant!.id}`)
          .order("created_at", { ascending: false }).limit(200),
      ),
  });
  const nameOf = (id: string | null) => restaurants.find((r) => r.id === id)?.name ?? "another restaurant";
  const requests = (query.data ?? []).map((c) => {
    const incoming = c.restaurant_id === restaurant?.id;
    const mine = incoming ? c.to_status : c.from_status;
    return {
      id: c.id,
      studentId: c.student_code,
      studentName: c.student_name,
      university: c.university,
      type: (!c.from_restaurant_id ? "new_card" : incoming ? "swap_in" : "swap_out") as "new_card" | "swap_in" | "swap_out",
      otherRestaurant: c.from_restaurant_id ? nameOf(incoming ? c.from_restaurant_id : c.restaurant_id) : undefined,
      date: formatWhen(c.created_at),
      // "pending" means this restaurant still has to answer.
      status: (c.status === "pending" ? (mine === "pending" ? "pending" : "waiting") : c.status) as
        "pending" | "waiting" | "accepted" | "rejected",
    };
  });
  return { ...query, requests };
}

export function useRestaurantSummary() {
  const { restaurant } = useAuth();
  return useQuery({
    queryKey: ["restaurant-summary", restaurant?.id],
    enabled: !!restaurant,
    queryFn: () => must(supabase.from("restaurant_summary").select("*").eq("restaurant_id", restaurant!.id).single()),
  });
}

export function useRestaurantAccess() {
  const { restaurant } = useAuth();
  return useQuery({
    queryKey: ['restaurant-access', restaurant?.id], enabled: !!restaurant,
    queryFn: () => must(supabase.rpc('can_manage_restaurant')),
  });
}
