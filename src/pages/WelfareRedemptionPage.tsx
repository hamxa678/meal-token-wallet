import { useState, useEffect, useCallback } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { mockRestaurants } from "@/data/mock";
import {
  Zap, Clock, CheckCircle2, XCircle, Send, Bell, ArrowRight, RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";

type RequestStatus =
  | "idle"
  | "pending_restaurant"      // waiting for restaurant to accept/reject
  | "restaurant_approved"     // restaurant approved, student must send code
  | "restaurant_rejected"     // restaurant rejected
  | "code_sent"               // student sent the code
  | "redemption_success"      // restaurant redeemed successfully
  | "redemption_failed";      // redemption failed

interface WelfareRequest {
  restaurantId: string;
  restaurantName: string;
  status: RequestStatus;
  tokenType: "lunch" | "dinner";
  code: string;
  failureReason?: string;
  timestamp: number;
}

function getMealWindow(): "lunch" | "dinner" | null {
  const hour = new Date().getHours();
  if (hour >= 11 && hour < 15) return "lunch";
  if (hour >= 18 && hour < 21) return "dinner";
  return null;
}

export default function WelfareRedemptionPage() {
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string | null>(null);
  const [request, setRequest] = useState<WelfareRequest | null>(null);
  const [code, setCode] = useState("");

  const mealWindow = getMealWindow();

  // Simulate restaurant response after request is sent
  useEffect(() => {
    if (request?.status !== "pending_restaurant") return;
    const timer = setTimeout(() => {
      // 80% chance approval for demo
      const approved = Math.random() > 0.2;
      if (approved) {
        setRequest((prev) => prev ? { ...prev, status: "restaurant_approved" } : null);
        toast.success("Restaurant approved your request! Send your 360 Welfare code quickly.", { duration: 5000 });
        // Play notification sound
        try { new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgkKaviGI5OWOQl5Z/bWRkgI+Wl4+Bf3h8h4uPj4eEgoOGiIqJhoOBgYOGiIqJhYKAgIOGiYqIhIGAg4aJioiEgYCDhomKiA==").play(); } catch {}
      } else {
        setRequest((prev) => prev ? { ...prev, status: "restaurant_rejected" } : null);
        toast.error("Restaurant rejected your request.");
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [request?.status]);

  // Simulate restaurant redemption after code is sent
  useEffect(() => {
    if (request?.status !== "code_sent") return;
    const timer = setTimeout(() => {
      const success = Math.random() > 0.25;
      if (success) {
        setRequest((prev) => prev ? { ...prev, status: "redemption_success" } : null);
        toast.success("Token redeemed successfully! 🎉", { duration: 5000 });
      } else {
        setRequest((prev) => prev ? {
          ...prev,
          status: "redemption_failed",
          failureReason: "Token code expired — took more than 1 minute to process on POS",
        } : null);
        toast.error("Redemption failed. See details below.");
      }
    }, 4000);
    return () => clearTimeout(timer);
  }, [request?.status]);

  const handleSendRequest = () => {
    if (!selectedRestaurantId || !mealWindow) return;
    const restaurant = mockRestaurants.find((r) => r.id === selectedRestaurantId);
    if (!restaurant) return;

    setRequest({
      restaurantId: selectedRestaurantId,
      restaurantName: restaurant.name,
      status: "pending_restaurant",
      tokenType: mealWindow,
      code: "",
      timestamp: Date.now(),
    });
    toast.info(`Request sent to ${restaurant.name}. Waiting for approval…`);
  };

  const handleSendCode = () => {
    if (!code.trim() || code.trim().length < 4) {
      toast.error("Please enter a valid 360 Welfare code.");
      return;
    }
    setRequest((prev) => prev ? { ...prev, status: "code_sent", code: code.trim() } : null);
    toast.info("Code sent to restaurant! They have 1 minute to redeem.");
    setCode("");
  };

  const handleReset = () => {
    setRequest(null);
    setSelectedRestaurantId(null);
    setCode("");
  };

  const isTerminal = request?.status === "redemption_success" || request?.status === "redemption_failed" || request?.status === "restaurant_rejected";

  return (
    <div className="min-h-screen pb-24">
      <ScrollReveal>
        <div className="px-5 pt-14 pb-2">
          <h1 className="font-display text-2xl font-bold tracking-tight">360 Welfare</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Redeem tokens without your physical card
          </p>
        </div>
      </ScrollReveal>

      {/* Meal window status */}
      <ScrollReveal delay={60}>
        <div className={`mx-5 mt-3 rounded-2xl border p-4 ${
          mealWindow
            ? "border-accent/30 bg-accent/5"
            : "border-destructive/30 bg-destructive/5"
        }`}>
          <div className="flex items-center gap-2">
            <Clock size={16} className={mealWindow ? "text-accent" : "text-destructive"} />
            <p className="text-sm font-medium">
              {mealWindow
                ? `${mealWindow.charAt(0).toUpperCase() + mealWindow.slice(1)} window active`
                : "No meal window active"}
            </p>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {mealWindow === "lunch" && "Lunch tokens: 11:00 AM – 3:00 PM"}
            {mealWindow === "dinner" && "Dinner tokens: 6:00 PM – 9:00 PM"}
            {!mealWindow && "Token codes can only be generated during meal windows (11am–3pm or 6pm–9pm)."}
          </p>
        </div>
      </ScrollReveal>

      {/* How it works */}
      {!request && (
        <ScrollReveal delay={80}>
          <div className="mx-5 mt-4 rounded-2xl border border-border bg-card p-4">
            <p className="text-sm font-medium mb-2">How 360 Welfare works</p>
            <div className="space-y-2">
              {[
                "Select a restaurant (even without your card deposited)",
                "Send a redemption request to the restaurant",
                "Wait for restaurant approval (they'll get a notification)",
                "Generate your token code in the 360 Welfare app",
                "Send the code back — restaurant has 1 min to redeem on POS",
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                    {i + 1}
                  </span>
                  <p className="text-xs text-muted-foreground">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* No active request → Select restaurant */}
      {!request && mealWindow && (
        <section className="px-5 pt-5">
          <ScrollReveal delay={120}>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Select a restaurant
            </p>
          </ScrollReveal>
          <div className="space-y-2">
            {mockRestaurants.map((r, i) => (
              <ScrollReveal key={r.id} delay={140 + i * 40}>
                <button
                  onClick={() => setSelectedRestaurantId(r.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 transition-all active:scale-[0.98] ${
                    selectedRestaurantId === r.id ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/30"
                  }`}
                >
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <img src={r.image} alt={r.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <p className="font-medium text-sm truncate">{r.name}</p>
                    <p className="text-xs text-muted-foreground">{r.cuisine} · {r.distance}</p>
                  </div>
                  {selectedRestaurantId === r.id && <ArrowRight size={14} className="text-primary" />}
                </button>
              </ScrollReveal>
            ))}
          </div>

          {selectedRestaurantId && (
            <ScrollReveal className="pt-4">
              <button
                onClick={handleSendRequest}
                className="w-full rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-lg active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
              >
                <Send size={16} /> Send Redemption Request
              </button>
            </ScrollReveal>
          )}
        </section>
      )}

      {/* Active request flow */}
      {request && (
        <div className="px-5 pt-5">
          {/* Restaurant info */}
          <ScrollReveal delay={60}>
            <div className="rounded-2xl border border-border bg-card p-4 flex items-center gap-3">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-muted">
                <img
                  src={mockRestaurants.find((r) => r.id === request.restaurantId)?.image}
                  alt={request.restaurantName}
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <p className="font-medium text-sm">{request.restaurantName}</p>
                <p className="text-xs text-muted-foreground capitalize">{request.tokenType} token · €{request.tokenType === "lunch" ? "4.30" : "11.80"}</p>
              </div>
            </div>
          </ScrollReveal>

          {/* Status: Pending */}
          {request.status === "pending_restaurant" && (
            <ScrollReveal delay={100}>
              <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/5 p-6 text-center">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 animate-pulse">
                  <Bell size={24} className="text-primary" />
                </div>
                <h3 className="mt-3 font-display text-base font-bold">Waiting for Restaurant</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {request.restaurantName} has been notified. They'll approve or reject shortly…
                </p>
                <div className="mt-3 flex items-center justify-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:0ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:200ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:400ms]" />
                </div>
              </div>
            </ScrollReveal>
          )}

          {/* Status: Approved → Enter code */}
          {request.status === "restaurant_approved" && (
            <ScrollReveal delay={100}>
              <div className="mt-4 rounded-2xl border-2 border-accent/40 bg-accent/5 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 size={18} className="text-accent" />
                  <p className="text-sm font-bold text-accent">Approved!</p>
                </div>
                <p className="text-xs text-muted-foreground mb-4">
                  Open the <span className="font-semibold text-foreground">360 Welfare</span> app, generate your token code, and enter it below. Be quick — codes expire in 1 minute!
                </p>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter 360 Welfare code…"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    className="rounded-xl font-mono tracking-wider text-center text-lg"
                    maxLength={12}
                    autoFocus
                  />
                </div>
                <button
                  onClick={handleSendCode}
                  disabled={!code.trim()}
                  className="mt-3 w-full rounded-xl bg-accent py-3 text-sm font-bold text-accent-foreground active:scale-[0.97] transition-transform disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Zap size={16} /> Send Code to Restaurant
                </button>
              </div>
            </ScrollReveal>
          )}

          {/* Status: Code sent → waiting for redemption */}
          {request.status === "code_sent" && (
            <ScrollReveal delay={100}>
              <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/5 p-6 text-center">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 animate-pulse">
                  <RefreshCw size={24} className="text-primary animate-spin" />
                </div>
                <h3 className="mt-3 font-display text-base font-bold">Processing Redemption</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Restaurant is processing your token code on POS…
                </p>
              </div>
            </ScrollReveal>
          )}

          {/* Status: Rejected */}
          {request.status === "restaurant_rejected" && (
            <ScrollReveal delay={100}>
              <div className="mt-4 rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-center">
                <XCircle size={36} className="text-destructive mx-auto" />
                <h3 className="mt-3 font-display text-base font-bold">Request Rejected</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {request.restaurantName} couldn't accept your request right now. Try again later or choose another restaurant.
                </p>
              </div>
            </ScrollReveal>
          )}

          {/* Status: Success */}
          {request.status === "redemption_success" && (
            <ScrollReveal delay={100}>
              <div className="mt-4 rounded-2xl border border-accent/30 bg-accent/5 p-6 text-center">
                <CheckCircle2 size={48} className="text-accent mx-auto" />
                <h3 className="mt-3 font-display text-lg font-bold">Token Redeemed! 🎉</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Your {request.tokenType} token (€{request.tokenType === "lunch" ? "4.30" : "11.80"}) was successfully redeemed at {request.restaurantName}.
                </p>
              </div>
            </ScrollReveal>
          )}

          {/* Status: Failed */}
          {request.status === "redemption_failed" && (
            <ScrollReveal delay={100}>
              <div className="mt-4 rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-center">
                <XCircle size={36} className="text-destructive mx-auto" />
                <h3 className="mt-3 font-display text-base font-bold">Redemption Failed</h3>
                <p className="mt-2 text-xs text-destructive">{request.failureReason}</p>
              </div>
            </ScrollReveal>
          )}

          {/* Reset button for terminal states */}
          {isTerminal && (
            <ScrollReveal delay={160}>
              <button
                onClick={handleReset}
                className="mt-5 w-full rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground active:scale-[0.98] transition-transform"
              >
                Start New Request
              </button>
            </ScrollReveal>
          )}
        </div>
      )}
    </div>
  );
}
