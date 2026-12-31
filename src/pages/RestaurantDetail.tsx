import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";
import { ScrollReveal } from "@/components/ScrollReveal";
import { TransactionRow } from "@/components/TransactionRow";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useMenu, useWallet } from "@/hooks/useData";
import { StudentPicker, type Friend } from "@/components/StudentPicker";
import { errorMessage, must } from "@/lib/platform";
import { ArrowLeft, Plus, Minus, ShoppingBag, Star, Wallet, CreditCard, Users, X, UserPlus, Truck, Bell, CheckCircle2, XCircle, Copy } from "lucide-react";
import { toast } from "sonner";

export default function RestaurantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { student } = useAuth();
  const { restaurants, credited: mine, activity, isPending } = useWallet();
  const { data: menu = [], isPending: menuPending } = useMenu(id);
  const menuItems = menu.filter((m) => m.available);
  const restaurant = restaurants.find((r) => r.id === id);
  const credited = mine.find((r) => r.id === id);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [tab, setTab] = useState<"menu" | "activity" | null>(null);
  const activeTab = tab ?? (credited ? "activity" : "menu");
  const [added, setAdded] = useState<{ id: string; name: string }[]>([]);
  const [showFriendPicker, setShowFriendPicker] = useState(false);
  const [choosingBuddy, setChoosingBuddy] = useState(false);
  // Declined or removed requests the student no longer wants to see.
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [buddyTip, setBuddyTip] = useState<string>("");

  // Split and delivery requests you have sent for this restaurant.
  const { data: sent = [] } = useQuery({
    queryKey: ["sent-invites", student?.id, id],
    enabled: !!student && !!id,
    queryFn: async () =>
      (await must(
        supabase.from("order_invites").select("*").eq("sender_id", student!.id).eq("restaurant_id", id!)
          .in("status", ["pending", "accepted", "rejected"])
          .gte("created_at", new Date(Date.now() - 2 * 3600_000).toISOString())
          .order("created_at", { ascending: false }),
      )) ?? [],
  });

  const invites = sent.filter((i) => !dismissed.includes(i.id));
  const dismiss = (inviteId?: string) => inviteId && setDismissed((prev) => [...prev, inviteId]);

  const action = useMutation({
    mutationFn: async (run: () => Promise<void>) => run(),
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => queryClient.invalidateQueries(),
  });

  if (!restaurant) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">{isPending ? "Loading…" : "Restaurant not found"}</p>
      </div>
    );
  }

  const cartTotal = Object.entries(cart).reduce((sum, [itemId, qty]) => {
    const item = menuItems.find((m) => m.id === itemId);
    return sum + (item ? item.price * qty : 0);
  }, 0);

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  const buddyInvite = invites.find((i) => i.kind === "buddy");
  const buddyRequest = choosingBuddy ? "selecting" : buddyInvite?.status ?? "idle";
  const selectedBuddy = buddyInvite ? { id: buddyInvite.recipient_id, name: buddyInvite.recipient_name } : null;
  const verificationCode = buddyInvite?.verification_code ?? "";
  const tipAmount = buddyRequest === "accepted" ? Math.max(0, parseFloat(buddyTip) || 0) : 0;

  const splitInvites = invites.filter((i) => i.kind === "split");
  const splitFriends = [
    ...splitInvites.map((i) => ({ id: i.recipient_id, name: i.recipient_name })),
    ...added.filter((a) => !splitInvites.some((i) => i.recipient_id === a.id)),
  ];
  const splitCount = splitFriends.length + 1;
  // Same rounding as the backend: friends pay an equal share, you cover the odd cents.
  const grandCents = Math.round((cartTotal + tipAmount) * 100);
  const perPersonAmount = Math.floor(grandCents / splitCount) / 100;
  const yourShare = (grandCents - Math.round(perPersonAmount * 100) * splitFriends.length) / 100;

  const splitState = (friendId: string) => {
    const invite = splitInvites.find((i) => i.recipient_id === friendId);
    if (!invite) return "not asked";
    if (invite.status !== "rejected" && perPersonAmount > Number(invite.amount)) return "bill changed";
    return invite.status === "rejected" ? "declined" : invite.status;
  };
  const toAsk = splitFriends.filter((f) => !["pending", "accepted"].includes(splitState(f.id)));
  const splitReady = splitFriends.every((f) => splitState(f.id) === "accepted");

  const updateCart = (itemId: string, delta: number) => {
    setCart((prev) => {
      const next = { ...prev };
      next[itemId] = (next[itemId] || 0) + delta;
      if (next[itemId] <= 0) delete next[itemId];
      return next;
    });
  };

  const addFriend = (friend: Friend) => {
    setAdded((prev) => (prev.some((f) => f.id === friend.id) ? prev : [...prev, { id: friend.id, name: friend.full_name }]));
    setShowFriendPicker(false);
  };

  const removeFriend = (friendId: string) => {
    setAdded((prev) => prev.filter((f) => f.id !== friendId));
    const invite = splitInvites.find((i) => i.recipient_id === friendId);
    dismiss(invite?.id);
    if (invite && invite.status !== "rejected") {
      action.mutate(async () => { await must(supabase.rpc("cancel_order_invite", { p_id: invite.id })); });
    }
  };

  const askToSplit = () =>
    action.mutate(async () => {
      for (const f of toAsk) {
        await must(supabase.rpc("create_order_invite", { p_kind: "split", p_recipient: f.id, p_restaurant: restaurant.id, p_amount: perPersonAmount }));
      }
      toast.info("Split request sent. You can order once everyone accepts.");
    });

  const handleSendBuddyRequest = (buddy: Friend) => {
    setChoosingBuddy(false);
    action.mutate(async () => {
      await must(supabase.rpc("create_order_invite", { p_kind: "buddy", p_recipient: buddy.id, p_restaurant: restaurant.id }));
      toast.info(`Request sent to ${buddy.full_name}! Waiting for response…`, { icon: <Bell size={16} /> });
    });
  };

  const chooseBuddy = () => {
    dismiss(buddyInvite?.id);
    setChoosingBuddy(true);
  };

  const handleCancelBuddy = () => {
    setBuddyTip("");
    if (buddyInvite) action.mutate(async () => { await must(supabase.rpc("cancel_order_invite", { p_id: buddyInvite.id })); });
  };

  const handleCheckout = () => {
    if (!splitReady) {
      toast.error("Every friend in the split must accept first");
      return;
    }
    action.mutate(async () => {
      const result = (await must(
        supabase.rpc("place_order", {
          p_restaurant: restaurant.id,
          p_items: Object.entries(cart).map(([itemId, qty]) => ({ id: itemId, qty })),
          p_split: splitInvites.filter((i) => i.status === "accepted").map((i) => i.id),
          p_buddy: buddyRequest === "accepted" ? buddyInvite!.id : undefined,
          p_tip: tipAmount,
        }),
      )) as { total: number; your_share: number; buddy_code: string | null };
      const buddyInfo = result.buddy_code ? ` Buddy code: ${result.buddy_code}` : "";
      toast.success(`Order placed! You paid €${Number(result.your_share).toFixed(2)} of €${Number(result.total).toFixed(2)}.${buddyInfo}`);
      setCart({});
      setAdded([]);
      setBuddyTip("");
    });
  };

  const categories = [...new Set(menuItems.map((m) => m.category))];
  const restaurantTxns = activity.filter((tx) => tx.restaurantId === restaurant.id);

  return (
    <div className="min-h-screen pb-32">
      {/* Hero */}
      <div className="relative h-52 overflow-hidden">
        <img src={restaurant.image} alt={restaurant.name} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />
        <button
          onClick={() => navigate(-1)}
          className="absolute left-4 top-10 flex h-9 w-9 items-center justify-center rounded-full bg-card/80 backdrop-blur-sm active:scale-95"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="absolute bottom-4 left-5 right-5">
          <h1 className="font-display text-2xl font-bold text-primary-foreground leading-tight">{restaurant.name}</h1>
          <div className="mt-1 flex items-center gap-2 text-sm text-primary-foreground/80">
            <span>{restaurant.cuisine}</span>
            <span>·</span>
            <span className="truncate">{restaurant.address}</span>
          </div>
        </div>
      </div>

      {/* Balance card */}
      {credited && (
        <ScrollReveal className="px-5 pt-4">
          <div className="rounded-2xl bg-primary/8 border border-primary/15 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wallet size={16} className="text-primary" />
                <span className="text-sm font-medium">Your Balance Here</span>
              </div>
              <p className="font-display text-xl font-bold tabular-nums text-primary">
                €{credited.creditBalance.toFixed(2)}
              </p>
            </div>
            <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
              <CreditCard size={11} />
              {credited.cardActive ? `Card deposited since ${credited.cardDepositedDate}` : "Credit only — your card isn't here"}
            </p>
          </div>
        </ScrollReveal>
      )}

      {/* Tabs */}
      <ScrollReveal className="px-5 pt-4" delay={80}>
        <div className="flex rounded-xl bg-secondary p-1">
          {(["activity", "menu"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setTab(tab)}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "activity" ? "Recent Activity" : "Menu"}
            </button>
          ))}
        </div>
      </ScrollReveal>

      {/* Activity tab */}
      {activeTab === "activity" && (
        <section className="px-5 pt-4">
          {restaurantTxns.length > 0 ? (
            <ScrollReveal delay={140}>
              <div className="divide-y divide-border">
                {restaurantTxns.map((tx) => (
                  <TransactionRow key={tx.id} tx={tx} />
                ))}
              </div>
            </ScrollReveal>
          ) : (
            <ScrollReveal delay={140}>
              <div className="py-12 text-center">
                <p className="text-sm text-muted-foreground">No activity with this restaurant yet.</p>
              </div>
            </ScrollReveal>
          )}
        </section>
      )}

      {/* Menu tab */}
      {activeTab === "menu" && (
        <>
          {/* Split with friends section */}
          <ScrollReveal className="px-5 pt-5" delay={100}>
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users size={16} className="text-primary" />
                  <span className="text-sm font-semibold">Split the Bill</span>
                </div>
                <button
                  onClick={() => setShowFriendPicker(!showFriendPicker)}
                  className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary active:scale-95 transition-transform"
                >
                  <UserPlus size={13} />
                  Add Friend
                </button>
              </div>

              {splitFriends.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {splitFriends.map((friend) => (
                    <span
                      key={friend.id}
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary/8 border border-primary/15 px-3 py-1 text-xs font-medium"
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                        {friend.name.charAt(0)}
                      </span>
                      {friend.name}
                      <span className={splitState(friend.id) === "accepted" ? "text-token-active" : "text-muted-foreground"}>· {splitState(friend.id)}</span>
                      <button onClick={() => removeFriend(friend.id)} className="ml-0.5 rounded-full p-0.5 hover:bg-destructive/10 active:scale-90">
                        <X size={11} className="text-muted-foreground" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {splitFriends.length > 0 && cartCount > 0 && (
                <div className="mt-3 rounded-xl bg-secondary/60 px-3 py-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Total</span>
                    <span className="font-medium tabular-nums">€{cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Split {splitCount} ways</span>
                    <span className="font-bold text-primary tabular-nums">€{perPersonAmount.toFixed(2)} each</span>
                  </div>
                </div>
              )}

              {toAsk.length > 0 && cartCount > 0 && (
                <button
                  onClick={askToSplit}
                  disabled={action.isPending}
                  className="mt-3 w-full rounded-xl bg-primary py-2 text-xs font-semibold text-primary-foreground active:scale-[0.98] disabled:opacity-50"
                >
                  Send split request
                </button>
              )}

              {splitFriends.length === 0 && (
                <p className="mt-2 text-xs text-muted-foreground">Dining with friends? Add them to split the bill equally.</p>
              )}

              {showFriendPicker && (
                <div className="mt-3">
                  <StudentPicker onPick={addFriend} exclude={splitFriends.map((f) => f.id)} />
                </div>
              )}
            </div>
          </ScrollReveal>

          {/* Buddy Delivery Section — only when cart has items */}
          {cartCount > 0 && (
            <ScrollReveal className="px-5 pt-3" delay={120}>
              <div className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Truck size={16} className="text-accent-foreground" />
                    <span className="text-sm font-semibold">Buddy Delivery</span>
                  </div>
                  {buddyRequest === "idle" && (
                    <button
                      onClick={chooseBuddy}
                      className="flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground active:scale-95 transition-transform"
                    >
                      <UserPlus size={13} />
                      Ask a Buddy
                    </button>
                  )}
                  {(buddyRequest === "accepted" || buddyRequest === "pending") && (
                    <button
                      onClick={handleCancelBuddy}
                      className="flex items-center gap-1.5 rounded-full bg-destructive/10 px-3 py-1.5 text-xs font-medium text-destructive active:scale-95 transition-transform"
                    >
                      <X size={13} />
                      Cancel
                    </button>
                  )}
                </div>

                {buddyRequest === "idle" && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Can't pick up your order? Ask a buddy nearby to deliver it for you.
                  </p>
                )}

                {/* Buddy search */}
                {buddyRequest === "selecting" && (
                  <div className="mt-3">
                    <StudentPicker onPick={handleSendBuddyRequest} aria-label="Search buddy by name or ID…" placeholder="Search buddy by name or ID…" />
                    <button
                      onClick={() => setChoosingBuddy(false)}
                      className="mt-2 w-full rounded-lg bg-secondary py-2 text-xs font-medium text-muted-foreground active:scale-[0.98]"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {/* Pending state */}
                {buddyRequest === "pending" && selectedBuddy && (
                  <div className="mt-3 rounded-xl bg-secondary/60 p-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                        <Bell size={18} className="text-primary animate-pulse" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">Waiting for {selectedBuddy.name}…</p>
                        <p className="text-xs text-muted-foreground">Request sent with notification 🔔</p>
                      </div>
                    </div>
                    <div className="mt-2 flex gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-primary/20 overflow-hidden">
                        <div className="h-full bg-primary rounded-full animate-pulse" style={{ width: "60%" }} />
                      </div>
                    </div>
                  </div>
                )}

                {/* Accepted — show verification code */}
                {buddyRequest === "accepted" && selectedBuddy && (
                  <div className="mt-3 space-y-3">
                    <div className="flex items-center gap-3 rounded-xl bg-accent/20 border border-accent/30 p-3">
                      <CheckCircle2 size={20} className="text-accent-foreground shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold">{selectedBuddy.name} accepted!</p>
                        <p className="text-xs text-muted-foreground">Your buddy will pick up and deliver your order.</p>
                      </div>
                    </div>

                    <div className="rounded-xl bg-card border-2 border-dashed border-primary/30 p-4 text-center">
                      <p className="text-xs text-muted-foreground mb-1">Verification Code</p>
                      <p className="font-display text-3xl font-bold tracking-[0.2em] text-primary">{verificationCode}</p>
                      <p className="text-[10px] text-muted-foreground mt-1.5">
                        Both you, your buddy & the restaurant share this code
                      </p>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(verificationCode);
                          toast.success("Code copied!");
                        }}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary active:scale-95"
                      >
                        <Copy size={12} />
                        Copy Code
                      </button>
                    </div>

                    {/* Delivery Tip */}
                    <div className="rounded-xl border border-border bg-secondary/40 p-3">
                      <p className="text-xs font-semibold mb-1">Delivery Tip for {selectedBuddy.name}</p>
                      <p className="text-[10px] text-muted-foreground mb-2">
                        This amount will be credited to your buddy at {restaurant.name}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-muted-foreground">€</span>
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          value={buddyTip}
                          onChange={(e) => setBuddyTip(e.target.value)}
                          aria-label="0.00" placeholder="0.00"
                          className="flex-1 rounded-lg bg-background border border-border px-3 py-2 text-sm font-medium tabular-nums placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                      </div>
                      {parseFloat(buddyTip) > 0 && (
                        <p className="mt-1.5 text-xs text-primary font-medium">
                          +€{parseFloat(buddyTip).toFixed(2)} will be added to your total
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Rejected */}
                {buddyRequest === "rejected" && selectedBuddy && (
                  <div className="mt-3 flex items-center gap-3 rounded-xl bg-destructive/10 border border-destructive/20 p-3">
                    <XCircle size={20} className="text-destructive shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-destructive">{selectedBuddy.name} declined</p>
                      <p className="text-xs text-muted-foreground">Try asking another buddy.</p>
                    </div>
                    <button
                      onClick={chooseBuddy}
                      className="rounded-full bg-secondary px-3 py-1.5 text-xs font-medium active:scale-95"
                    >
                      Retry
                    </button>
                  </div>
                )}
              </div>
            </ScrollReveal>
          )}

          {menuItems.length === 0 && (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">{menuPending ? "Loading menu…" : "This restaurant hasn't added its menu yet."}</p>
          )}

          {/* Menu categories */}
          {categories.map((cat) => (
            <section key={cat} className="px-5 pt-6">
              <ScrollReveal>
                <h2 className="font-display text-lg font-semibold">{cat}</h2>
              </ScrollReveal>
              <div className="mt-2 space-y-2">
                {menuItems
                  .filter((m) => m.category === cat)
                  .map((item, i) => (
                    <ScrollReveal key={item.id} delay={i * 60}>
                      <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{item.name}</p>
                          <p className="text-xs text-muted-foreground text-pretty">{item.description}</p>
                          <p className="mt-1 text-sm font-semibold text-primary tabular-nums">€{item.price.toFixed(2)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {cart[item.id] ? (
                            <>
                              <button aria-label={`Remove ${item.name}`} onClick={() => updateCart(item.id, -1)} className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary active:scale-90">
                                <Minus size={14} />
                              </button>
                              <span className="w-5 text-center text-sm font-semibold tabular-nums">{cart[item.id]}</span>
                            </>
                          ) : null}
                          <button aria-label={`Add ${item.name}`} onClick={() => updateCart(item.id, 1)} className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground active:scale-90">
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    </ScrollReveal>
                  ))}
              </div>
            </section>
          ))}
        </>
      )}

      {/* Cart bar */}
      {cartCount > 0 && (
        <div className="checkout-bar fixed left-0 right-0 z-40 mx-auto max-w-6xl px-5">
          <button
            aria-label="Place order"
            onClick={handleCheckout}
            disabled={action.isPending || buddyRequest === "pending" || !splitReady}
            className="flex w-full items-center justify-between gap-3 rounded-2xl bg-primary px-5 py-3.5 text-primary-foreground shadow-lg active:scale-[0.98] transition-transform disabled:opacity-60"
          >
            <div className="flex min-w-0 items-center gap-2">
              <ShoppingBag size={18} />
              <span className="font-medium">
                {cartCount} item{cartCount > 1 ? "s" : ""}
                {splitFriends.length > 0 && (
                  <span className="ml-1 text-primary-foreground/70">· {splitCount} people</span>
                )}
                {buddyRequest === "accepted" && selectedBuddy && (
                  <span className="ml-1 text-primary-foreground/70">· 🚶 {selectedBuddy.name}</span>
                )}
              </span>
            </div>
            <div className="shrink-0 text-right">
              <span className="font-display text-lg font-bold tabular-nums">
                €{yourShare.toFixed(2)}
              </span>
              {splitFriends.length > 0 && (
                <span className="block text-[10px] text-primary-foreground/60">your share · total €{(cartTotal + tipAmount).toFixed(2)}</span>
              )}
              {!splitReady && (
                <span className="block text-[10px] text-primary-foreground/60">Waiting for friends…</span>
              )}
              {buddyRequest === "pending" && (
                <span className="block text-[10px] text-primary-foreground/60">Waiting for buddy…</span>
              )}
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
