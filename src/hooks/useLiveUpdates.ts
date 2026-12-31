import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { playAlert } from "@/lib/sound";

type Row = Record<string, string>;
type Watch = [table: string, column: string, onChange?: (row: Row, inserted: boolean) => void];

const alert = (message: string, loud = false) => {
  playAlert(loud);
  toast(message, { duration: loud ? 8000 : 4000 });
};

const studentWatches: Watch[] = [
  ["welfare_requests", "student_id", (r) => {
    if (r.status === "approved") alert("The restaurant approved your request. Send your 360 Welfare code now!", true);
    if (r.status === "rejected") alert("The restaurant rejected your 360 Welfare request.");
    if (r.status === "redeemed") alert("Token redeemed successfully!");
    if (r.status === "failed") alert("Token redemption failed. See the details.");
  }],
  ["order_invites", "recipient_id", (r, inserted) => {
    if (inserted) alert(`${r.sender_name} sent you a ${r.kind === "buddy" ? "delivery" : "bill split"} request`, true);
  }],
  ["order_invites", "sender_id", (r, inserted) => {
    if (!inserted && (r.status === "accepted" || r.status === "rejected")) alert(`${r.recipient_name} ${r.status} your request`);
  }],
  ["gift_requests", "payer_id", (r, inserted) => {
    if (inserted) alert(`${r.requester_name} is asking you for a gift`);
  }],
  ["gift_requests", "requester_id", (r, inserted) => {
    if (!inserted) alert(`${r.payer_name} ${r.status} your gift request`);
  }],
  ["card_requests", "student_id", (r, inserted) => {
    if (!inserted && r.status !== "pending") alert(`Your card request was ${r.status}`);
  }],
  ["ledger", "student_id"],
  ["redemptions", "student_id"],
  ["orders", "student_id", (r, inserted) => {
    if (!inserted && r.status === "cancelled") alert("The restaurant cancelled your order. Your credit has been refunded.", true);
  }],
  ["orders", "buddy_id"],
];

const restaurantWatches: Watch[] = [
  ["welfare_requests", "restaurant_id", (r, inserted) => {
    if (inserted) alert(`New 360 Welfare request from ${r.student_name}`, true);
    else if (r.status === "code_sent") alert(`${r.student_name} sent the token code. You have 1 minute!`, true);
  }],
  ["orders", "restaurant_id", (r, inserted) => {
    if (inserted) alert(`New order from ${r.student_name}`);
  }],
  ["card_requests", "restaurant_id", (r, inserted) => {
    if (inserted) alert(`New card request from ${r.student_name}`);
  }],
  ["card_requests", "from_restaurant_id", (r, inserted) => {
    if (inserted) alert(`${r.student_name} wants to swap their card away`);
  }],
  ["redemptions", "restaurant_id"],
  ["ledger", "restaurant_id"],
];

/** Keeps the signed-in person's screens current and rings for things that need attention. */
export function useLiveUpdates(kind: "student" | "restaurant") {
  const queryClient = useQueryClient();
  const { student, restaurant } = useAuth();
  const id = kind === "student" ? student?.id : restaurant?.id;

  useEffect(() => {
    if (!id) return;
    let timer: number | undefined;
    const refresh = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => queryClient.invalidateQueries(), 250);
    };
    let channel = supabase.channel(`live-${kind}-${id}-${Math.random().toString(36).slice(2)}`);
    for (const [table, column, onChange] of kind === "student" ? studentWatches : restaurantWatches) {
      for (const event of ["INSERT", "UPDATE"] as const) {
        channel = channel.on(
          "postgres_changes",
          { event, schema: "public", table, filter: `${column}=eq.${id}` },
          (payload: unknown) => {
            onChange?.((payload as { new: Row }).new, event === "INSERT");
            refresh();
          },
        );
      }
    }
    let connected = false;
    channel.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        if (connected) refresh();
        connected = true;
      }
    });
    return () => {
      window.clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [id, kind, queryClient]);
}
