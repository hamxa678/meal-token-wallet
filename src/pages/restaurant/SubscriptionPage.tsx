import { useState } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ArrowLeft, CheckCircle2, Crown, Zap, Shield, Tag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { useSubscription } from "@/hooks/useSubscription";
import { getPaddleEnvironment, openPlanCheckout } from "@/lib/paddle";
import { errorMessage, formatDay, must } from "@/lib/platform";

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
  // Discount percent of the applied coupon, 0 when none.
  const [discount, setDiscount] = useState(0);
  const [couponError, setCouponError] = useState("");

  const queryClient = useQueryClient();
  const { restaurant } = useAuth();
  const details = restaurant?.details;
  const subscription = useSubscription();
  const { data: paid } = subscription;

  const activePlan = plans.find((p) => p.id === selectedPlan)!;
  const couponApplied = discount > 0;
  const finalPrice = Math.round(activePlan.price * (100 - discount)) / 100;
  const coupon = couponCode.trim().toUpperCase();

  const check = useMutation({
    mutationFn: () => must(supabase.rpc("check_coupon", { p_code: coupon })),
    onSuccess: (percent) => {
      setDiscount(percent as number);
      setCouponError("");
      toast.success(percent === 100 ? "🎉 Coupon applied! First month is free." : `Coupon applied: ${percent}% off`);
    },
    onError: (e) => { setDiscount(0); setCouponError(errorMessage(e)); },
  });
  const applyCoupon = () => check.mutate();

  const subscribe = useMutation({
    mutationFn: async () =>
      (await must(supabase.rpc("subscribe", { p_plan: selectedPlan, p_coupon: couponApplied ? coupon : undefined }))) as { status: string },
    onSuccess: (result) => {
      toast.success(
        result.status === "trial"
          ? `${activePlan.name} plan active — you're in your free month!`
          : `${activePlan.name} plan selected. Payment is still due.`,
      );
      queryClient.invalidateQueries();
      navigate("/r/dashboard");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const checkout = useMutation({
    mutationFn: () => openPlanCheckout(selectedPlan, couponApplied ? coupon : undefined),
    onError: (e) => toast.error(errorMessage(e)),
  });
  const portal = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("billing-portal", { body: { environment: getPaddleEnvironment() } });
      if (error) throw new Error("Could not open billing. Try again.");
      return data.url as string;
    },
    onSuccess: (url) => { window.open(url, "_blank", "noopener,noreferrer"); },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const handleSubscribe = () => discount === 100 ? subscribe.mutate() : checkout.mutate();


  return (
    <div className="min-h-screen pb-24">
      <PaymentTestModeBanner />
      {paid && (
        <div className="mx-5 mt-3 rounded-2xl border border-accent/30 bg-accent/5 p-4">
          <p className="text-sm font-semibold capitalize">{paid.plan} · {paid.status.replace("_", " ")}</p>
          {(paid.cancel_at_period_end || paid.status === "canceled") && <p className="mt-1 text-xs text-destructive">Subscription canceled — service access has ended.</p>}
          {paid.current_period_end && !paid.cancel_at_period_end && paid.status !== "canceled" && <p className="mt-1 text-xs text-muted-foreground">{paid.cancel_at_period_end || paid.status === "canceled" ? "Access until" : "Next renewal"}: {formatDay(paid.current_period_end)}</p>}
          <button onClick={() => portal.mutate()} disabled={portal.isPending} className="mt-3 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground">Manage billing</button>
        </div>
      )}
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

      {details && details.subscription_status !== "none" && (
        <p className="mx-5 mt-3 rounded-2xl border border-accent/30 bg-accent/5 p-3 text-xs">
          {details.subscription_status === "trial" && details.trial_ends_at
            ? `Current: ${details.plan} plan, free until ${formatDay(details.trial_ends_at)}.`
            : details.subscription_status === "active"
              ? `Current: ${details.plan} plan.`
              : `Current: ${details.plan} plan, waiting for payment.`}
        </p>
      )}

      {/* Plans */}
      <div className="px-5 mt-4 grid gap-4 md:grid-cols-3">
        {plans.map((plan, i) => {
          const Icon = plan.icon;
          const isSelected = selectedPlan === plan.id;
          return (
            <ScrollReveal key={plan.id} delay={60 + i * 40}>
              <button
                onClick={() => { setSelectedPlan(plan.id); setDiscount(0); setCouponError(""); }}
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
                aria-label="Enter coupon code" placeholder="Enter coupon code"
                value={couponCode}
                onChange={(e) => { setCouponCode(e.target.value); setCouponError(""); setDiscount(0); }}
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
                <span className="text-xs font-medium">{coupon} applied — {discount === 100 ? "first month free!" : `${discount}% off`}</span>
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
                <span className="text-sm text-accent">{coupon} discount</span>
                <span className="text-sm font-medium text-accent">-€{activePlan.price - finalPrice}</span>
              </div>
            )}
            <div className="border-t border-border mt-2 pt-2 flex items-center justify-between">
              <span className="text-sm font-semibold">Due today</span>
              <span className="text-lg font-bold">€{finalPrice}</span>
            </div>
            {couponApplied && (
              <p className="text-[10px] text-muted-foreground mt-1">Your first month is free. Choose a paid subscription at €{activePlan.price}/month when it ends.</p>
            )}
          </div>

          <button
            onClick={handleSubscribe}
            disabled={subscribe.isPending || checkout.isPending || subscription.active}
            className="w-full mt-4 rounded-2xl bg-accent py-3.5 text-sm font-bold text-accent-foreground active:scale-[0.97] transition-transform shadow-lg"
          >
            {discount === 100 ? "Start Free Trial" : `Subscribe — €${activePlan.price}/mo`}
          </button>
          {discount < 100 && <p className="mt-2 text-center text-[10px] text-muted-foreground">Checkout confirms the total, including any tax, before you pay.</p>}
        </div>
      </ScrollReveal>
    </div>
  );
}
