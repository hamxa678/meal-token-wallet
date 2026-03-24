import { useState } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ArrowLeft, CheckCircle2, Crown, Zap, Shield, Tag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";

const plans = [
  {
    id: "starter",
    name: "Starter",
    price: 29,
    icon: Zap,
    features: ["Up to 50 student cards", "Order management", "Basic reports", "Token redemption"],
  },
  {
    id: "professional",
    name: "Professional",
    price: 59,
    icon: Crown,
    popular: true,
    features: ["Up to 200 student cards", "Order management", "Advanced analytics", "Token redemption", "Priority support", "Bill splitting insights"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 99,
    icon: Shield,
    features: ["Unlimited student cards", "Full analytics suite", "Token redemption", "Dedicated support", "API access", "Multi-branch management"],
  },
];

export default function SubscriptionPage() {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState("professional");
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState("");

  const activePlan = plans.find((p) => p.id === selectedPlan)!;
  const discount = couponApplied ? 100 : 0;
  const finalPrice = couponApplied ? 0 : activePlan.price;

  const applyCoupon = () => {
    if (couponCode.trim().toUpperCase() === "NEWUSER") {
      setCouponApplied(true);
      setCouponError("");
      toast.success("🎉 Coupon applied! First month is free.");
    } else {
      setCouponApplied(false);
      setCouponError("Invalid coupon code");
    }
  };

  const handleSubscribe = () => {
    toast.success(
      couponApplied
        ? `Subscribed to ${activePlan.name} — first month free!`
        : `Subscribed to ${activePlan.name} — €${activePlan.price}/month`
    );
    navigate("/r/dashboard");
  };

  return (
    <div className="min-h-screen pb-24">
      <ScrollReveal>
        <div className="px-5 pt-14 pb-2 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-xl hover:bg-secondary active:scale-95 transition-all">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">Subscription</h1>
            <p className="text-sm text-muted-foreground">Choose a plan for your restaurant</p>
          </div>
        </div>
      </ScrollReveal>

      {/* Plans */}
      <div className="px-5 mt-4 space-y-3">
        {plans.map((plan, i) => {
          const Icon = plan.icon;
          const isSelected = selectedPlan === plan.id;
          return (
            <ScrollReveal key={plan.id} delay={60 + i * 40}>
              <button
                onClick={() => { setSelectedPlan(plan.id); setCouponApplied(false); setCouponError(""); }}
                className={`w-full rounded-2xl border-2 p-4 text-left transition-all active:scale-[0.98] ${
                  isSelected
                    ? "border-accent bg-accent/5 shadow-md"
                    : "border-border bg-card hover:border-accent/30"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${isSelected ? "bg-accent text-accent-foreground" : "bg-secondary text-muted-foreground"}`}>
                      <Icon size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-bold">{plan.name}</p>
                      {plan.popular && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-accent/10 text-accent">Most Popular</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold">€{plan.price}</p>
                    <p className="text-[10px] text-muted-foreground">/month</p>
                  </div>
                </div>
                <div className="space-y-1.5">
                  {plan.features.map((f) => (
                    <div key={f} className="flex items-center gap-2">
                      <CheckCircle2 size={12} className={isSelected ? "text-accent" : "text-muted-foreground"} />
                      <span className="text-xs text-muted-foreground">{f}</span>
                    </div>
                  ))}
                </div>
              </button>
            </ScrollReveal>
          );
        })}
      </div>

      {/* Coupon Code */}
      <ScrollReveal delay={220}>
        <div className="px-5 mt-5">
          <div className="rounded-2xl bg-card border border-border p-4">
            <div className="flex items-center gap-2 mb-3">
              <Tag size={16} className="text-accent" />
              <span className="text-sm font-semibold">Have a coupon?</span>
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Enter coupon code"
                value={couponCode}
                onChange={(e) => { setCouponCode(e.target.value); setCouponError(""); setCouponApplied(false); }}
                className="flex-1 rounded-xl"
              />
              <button
                onClick={applyCoupon}
                disabled={!couponCode.trim()}
                className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground active:scale-95 transition-transform disabled:opacity-50"
              >
                Apply
              </button>
            </div>
            {couponApplied && (
              <div className="mt-2 flex items-center gap-1.5 text-accent">
                <CheckCircle2 size={14} />
                <span className="text-xs font-medium">NEWUSER applied — first month free!</span>
              </div>
            )}
            {couponError && (
              <p className="mt-2 text-xs text-destructive">{couponError}</p>
            )}
          </div>
        </div>
      </ScrollReveal>

      {/* Summary & Subscribe */}
      <ScrollReveal delay={260}>
        <div className="px-5 mt-5">
          <div className="rounded-2xl bg-card border border-border p-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-muted-foreground">{activePlan.name} plan</span>
              <span className="text-sm font-medium">€{activePlan.price}/mo</span>
            </div>
            {couponApplied && (
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-accent">NEWUSER discount</span>
                <span className="text-sm font-medium text-accent">-€{activePlan.price}</span>
              </div>
            )}
            <div className="border-t border-border mt-2 pt-2 flex items-center justify-between">
              <span className="text-sm font-semibold">Due today</span>
              <span className="text-lg font-bold">€{finalPrice}</span>
            </div>
            {couponApplied && (
              <p className="text-[10px] text-muted-foreground mt-1">Then €{activePlan.price}/month after the first month</p>
            )}
          </div>

          <button
            onClick={handleSubscribe}
            className="w-full mt-4 rounded-2xl bg-accent py-3.5 text-sm font-bold text-accent-foreground active:scale-[0.97] transition-transform shadow-lg"
          >
            {couponApplied ? "Start Free Trial" : `Subscribe — €${activePlan.price}/mo`}
          </button>
        </div>
      </ScrollReveal>
    </div>
  );
}
