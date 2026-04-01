import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ScrollReveal } from "@/components/ScrollReveal";
import { TransactionRow } from "@/components/TransactionRow";
import { mockRestaurants, mockMenuItems, myCreditedRestaurants, getTransactionsForRestaurant } from "@/data/mock";
import { ArrowLeft, Plus, Minus, ShoppingBag, Star, Wallet, CreditCard, Users, X, UserPlus, Truck, Bell, CheckCircle2, XCircle, Copy } from "lucide-react";
import { toast } from "sonner";

interface SplitFriend {
  id: string;
  name: string;
}

const mockFriends: SplitFriend[] = [
  { id: "f1", name: "Alessia R." },
  { id: "f2", name: "Matteo B." },
  { id: "f3", name: "Luca P." },
  { id: "f4", name: "Sofia G." },
  { id: "f5", name: "Marco D." },
];

type BuddyRequestStatus = "idle" | "selecting" | "pending" | "accepted" | "rejected";

function generateVerificationCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export default function RestaurantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const restaurant = mockRestaurants.find((r) => r.id === id);
  const credited = myCreditedRestaurants.find((r) => r.id === id);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [activeTab, setActiveTab] = useState<"menu" | "activity">(credited ? "activity" : "menu");
  const [splitFriends, setSplitFriends] = useState<SplitFriend[]>([]);
  const [showFriendPicker, setShowFriendPicker] = useState(false);
  const [friendSearch, setFriendSearch] = useState("");

  // Buddy delivery state
  const [buddyRequest, setBuddyRequest] = useState<BuddyRequestStatus>("idle");
  const [buddySearch, setBuddySearch] = useState("");
  const [selectedBuddy, setSelectedBuddy] = useState<SplitFriend | null>(null);
  const [verificationCode, setVerificationCode] = useState("");
  const [buddyTip, setBuddyTip] = useState<string>("");

  if (!restaurant) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Restaurant not found</p>
      </div>
    );
  }

  const cartTotal = Object.entries(cart).reduce((sum, [itemId, qty]) => {
    const item = mockMenuItems.find((m) => m.id === itemId);
    return sum + (item ? item.price * qty : 0);
  }, 0);

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const splitCount = splitFriends.length + 1;
  const perPersonAmount = cartTotal / splitCount;

  const updateCart = (itemId: string, delta: number) => {
    setCart((prev) => {
      const next = { ...prev };
      next[itemId] = (next[itemId] || 0) + delta;
      if (next[itemId] <= 0) delete next[itemId];
      return next;
    });
  };

  const addFriend = (friend: SplitFriend) => {
    if (!splitFriends.find((f) => f.id === friend.id)) {
      setSplitFriends((prev) => [...prev, friend]);
    }
    setFriendSearch("");
    setShowFriendPicker(false);
  };

  const removeFriend = (friendId: string) => {
    setSplitFriends((prev) => prev.filter((f) => f.id !== friendId));
  };

  const handleSendBuddyRequest = (buddy: SplitFriend) => {
    setSelectedBuddy(buddy);
    setBuddyRequest("pending");
    setBuddySearch("");
    // Play notification sound simulation
    toast.info(`Request sent to ${buddy.name}! Waiting for response…`, { icon: <Bell size={16} /> });
    // Simulate buddy response after 2 seconds
    setTimeout(() => {
      setBuddyRequest("accepted");
      const code = generateVerificationCode();
      setVerificationCode(code);
      toast.success(`${buddy.name} accepted your delivery request!`, { icon: <CheckCircle2 size={16} /> });
    }, 2000);
  };

  const handleCancelBuddy = () => {
    setBuddyRequest("idle");
    setSelectedBuddy(null);
    setVerificationCode("");
    setBuddyTip("");
  };

  const handleCheckout = () => {
    const tipAmount = parseFloat(buddyTip) || 0;
    const buddyInfo = buddyRequest === "accepted" && selectedBuddy
      ? ` 🚶 Buddy delivery by ${selectedBuddy.name} — Code: ${verificationCode}${tipAmount > 0 ? ` — Tip: €${tipAmount.toFixed(2)} (credited to ${selectedBuddy.name} at ${restaurant.name})` : ""}`
      : "";
    const totalWithTip = cartTotal + tipAmount;
    if (splitFriends.length > 0) {
      const names = splitFriends.map((f) => f.name).join(", ");
      const perPerson = totalWithTip / splitCount;
      toast.success(
        `Order placed! €${totalWithTip.toFixed(2)} split ${splitCount} ways — you pay €${perPerson.toFixed(2)}. Split with: ${names}${buddyInfo}`
      );
    } else {
      toast.success(`Order placed! €${totalWithTip.toFixed(2)} deducted from credit.${buddyInfo}`);
    }
    setCart({});
    setSplitFriends([]);
    setBuddyRequest("idle");
    setSelectedBuddy(null);
    setVerificationCode("");
    setBuddyTip("");
  };

  const filteredFriends = mockFriends.filter(
    (f) =>
      !splitFriends.find((sf) => sf.id === f.id) &&
      f.name.toLowerCase().includes(friendSearch.toLowerCase())
  );

  const buddyFilteredFriends = mockFriends.filter(
    (f) => f.name.toLowerCase().includes(buddySearch.toLowerCase())
  );

  const categories = [...new Set(mockMenuItems.map((m) => m.category))];
  const restaurantTxns = getTransactionsForRestaurant(restaurant.name);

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
            <span className="inline-flex items-center gap-1">
              <Star size={12} fill="currentColor" /> {restaurant.rating}
            </span>
            <span>·</span>
            <span>{restaurant.cuisine}</span>
            <span>·</span>
            <span>{restaurant.distance}</span>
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
                €{(credited.creditBalance + credited.tokenBalance).toFixed(2)}
              </p>
            </div>
            <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><CreditCard size={11} /> Credit: €{credited.creditBalance.toFixed(2)}</span>
              <span>Tokens: €{credited.tokenBalance.toFixed(2)}</span>
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">Card deposited since {credited.cardDepositedDate}</p>
          </div>
        </ScrollReveal>
      )}

      {/* Tabs */}
      <ScrollReveal className="px-5 pt-4" delay={80}>
        <div className="flex rounded-xl bg-secondary p-1">
          {(["activity", "menu"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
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

              {splitFriends.length === 0 && (
                <p className="mt-2 text-xs text-muted-foreground">Dining with friends? Add them to split the bill equally.</p>
              )}

              {showFriendPicker && (
                <div className="mt-3 rounded-xl border border-border bg-background p-2">
                  <input
                    type="text"
                    value={friendSearch}
                    onChange={(e) => setFriendSearch(e.target.value)}
                    placeholder="Search by name…"
                    className="w-full rounded-lg bg-secondary px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <div className="mt-2 max-h-36 space-y-0.5 overflow-y-auto">
                    {filteredFriends.length > 0 ? (
                      filteredFriends.map((friend) => (
                        <button
                          key={friend.id}
                          onClick={() => addFriend(friend)}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-secondary active:scale-[0.98] transition-all"
                        >
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                            {friend.name.charAt(0)}
                          </span>
                          {friend.name}
                        </button>
                      ))
                    ) : (
                      <p className="py-3 text-center text-xs text-muted-foreground">No friends found</p>
                    )}
                  </div>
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
                      onClick={() => setBuddyRequest("selecting")}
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
                  <div className="mt-3 rounded-xl border border-border bg-background p-2">
                    <input
                      type="text"
                      value={buddySearch}
                      onChange={(e) => setBuddySearch(e.target.value)}
                      placeholder="Search buddy by name or ID…"
                      className="w-full rounded-lg bg-secondary px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                    <div className="mt-2 max-h-36 space-y-0.5 overflow-y-auto">
                      {buddyFilteredFriends.length > 0 ? (
                        buddyFilteredFriends.map((friend) => (
                          <button
                            key={friend.id}
                            onClick={() => handleSendBuddyRequest(friend)}
                            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-secondary active:scale-[0.98] transition-all"
                          >
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                              {friend.name.charAt(0)}
                            </span>
                            <div>
                              <p className="font-medium">{friend.name}</p>
                              <p className="text-xs text-muted-foreground">Tap to send request</p>
                            </div>
                          </button>
                        ))
                      ) : (
                        <p className="py-3 text-center text-xs text-muted-foreground">No buddies found</p>
                      )}
                    </div>
                    <button
                      onClick={() => setBuddyRequest("idle")}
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
                          placeholder="0.00"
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
                      onClick={() => { setBuddyRequest("selecting"); setSelectedBuddy(null); }}
                      className="rounded-full bg-secondary px-3 py-1.5 text-xs font-medium active:scale-95"
                    >
                      Retry
                    </button>
                  </div>
                )}
              </div>
            </ScrollReveal>
          )}

          {/* Menu categories */}
          {categories.map((cat) => (
            <section key={cat} className="px-5 pt-6">
              <ScrollReveal>
                <h2 className="font-display text-lg font-semibold">{cat}</h2>
              </ScrollReveal>
              <div className="mt-2 space-y-2">
                {mockMenuItems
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
                              <button onClick={() => updateCart(item.id, -1)} className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary active:scale-90">
                                <Minus size={14} />
                              </button>
                              <span className="w-5 text-center text-sm font-semibold tabular-nums">{cart[item.id]}</span>
                            </>
                          ) : null}
                          <button onClick={() => updateCart(item.id, 1)} className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground active:scale-90">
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
        <div className="fixed bottom-20 left-0 right-0 z-40 px-5">
          <button
            onClick={handleCheckout}
            disabled={buddyRequest === "pending"}
            className="flex w-full items-center justify-between rounded-2xl bg-primary px-5 py-3.5 text-primary-foreground shadow-lg active:scale-[0.98] transition-transform disabled:opacity-60"
          >
            <div className="flex items-center gap-2">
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
            <div className="text-right">
              <span className="font-display text-lg font-bold tabular-nums">
                {splitFriends.length > 0 ? `€${perPersonAmount.toFixed(2)}` : `€${cartTotal.toFixed(2)}`}
              </span>
              {splitFriends.length > 0 && (
                <span className="block text-[10px] text-primary-foreground/60">each · total €{cartTotal.toFixed(2)}</span>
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
