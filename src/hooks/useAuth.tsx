import { createContext, useContext, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { must } from "@/lib/platform";

export type Role = "student" | "restaurant" | "admin";
export type MyRestaurant = Tables<"restaurants"> & { details: Tables<"restaurant_details"> | null };

interface Account {
  roles: Role[];
  student: Tables<"students"> | null;
  restaurant: MyRestaurant | null;
}

export async function loadAccount(userId: string): Promise<Account> {
  const [roles, student, restaurant] = await Promise.all([
    must(supabase.from("user_roles").select("role").eq("user_id", userId)),
    must(supabase.from("students").select("*").eq("id", userId).maybeSingle()),
    must(supabase.from("restaurants").select("*").eq("owner_id", userId).maybeSingle()),
  ]);
  const details = restaurant
    ? await must(supabase.from("restaurant_details").select("*").eq("restaurant_id", restaurant.id).maybeSingle())
    : null;
  return {
    roles: (roles ?? []).map((r) => r.role),
    student,
    restaurant: restaurant ? { ...restaurant, details } : null,
  };
}

interface AuthValue extends Account {
  session: Session | null;
  loading: boolean;
  failed: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;
  const account = useQuery({
    queryKey: ["account", userId],
    queryFn: () => loadAccount(userId!),
    enabled: !!userId,
  });

  const signOut = async () => {
    await supabase.auth.signOut();
    queryClient.clear();
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        loading: !ready || (!!userId && account.isPending),
        failed: account.isError,
        roles: account.data?.roles ?? [],
        student: account.data?.student ?? null,
        restaurant: account.data?.restaurant ?? null,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}
