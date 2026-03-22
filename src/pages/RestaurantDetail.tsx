import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ScrollReveal } from "@/components/ScrollReveal";
import { mockRestaurants, mockMenuItems } from "@/data/mock";
import { ArrowLeft, Plus, Minus, ShoppingBag, Star } from "lucide-react";
import { toast } from "sonner";

export default function RestaurantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const restaurant = mockRestaurants.find((r) => r.id === id);
  const [cart, setCart] = useState<Record<string, number>>({});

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

      {/* Menu */}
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
