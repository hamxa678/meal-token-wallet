import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ScrollReveal } from "@/components/ScrollReveal";
import { TransactionRow } from "@/components/TransactionRow";
import { mockRestaurants, mockMenuItems, myCreditedRestaurants, getTransactionsForRestaurant } from "@/data/mock";
import { ArrowLeft, Plus, Minus, ShoppingBag, Star, Wallet, CreditCard } from "lucide-react";
import { toast } from "sonner";

export default function RestaurantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const restaurant = mockRestaurants.find((r) => r.id === id);
  const credited = myCreditedRestaurants.find((r) => r.id === id);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [activeTab, setActiveTab] = useState<"menu" | "activity">(credited ? "activity" : "menu");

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

  const updateCart = (itemId: string, delta: number) => {
    setCart((prev) => {
      const next = { ...prev };
      next[itemId] = (next[itemId] || 0) + delta;
      if (next[itemId] <= 0) delete next[itemId];
      return next;
    });
  };

  const handleCheckout = () => {
    toast.success(`Order placed! €${cartTotal.toFixed(2)} deducted from credit.`);
    setCart({});
  };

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

      {/* Balance card (if credited restaurant) */}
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
      {activeTab === "menu" && categories.map((cat) => (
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

      {/* Cart bar */}
      {cartCount > 0 && (
        <div className="fixed bottom-20 left-0 right-0 z-40 px-5">
          <button
            onClick={handleCheckout}
            className="flex w-full items-center justify-between rounded-2xl bg-primary px-5 py-3.5 text-primary-foreground shadow-lg active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center gap-2">
              <ShoppingBag size={18} />
              <span className="font-medium">{cartCount} item{cartCount > 1 ? "s" : ""}</span>
            </div>
            <span className="font-display text-lg font-bold tabular-nums">€{cartTotal.toFixed(2)}</span>
          </button>
        </div>
      )}
    </div>
  );
}
