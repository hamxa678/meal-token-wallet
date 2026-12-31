import { NavLink as RouterNavLink, useLocation } from "react-router-dom";
import { Home, UtensilsCrossed, Wallet, Gift, CreditCard, Zap } from "lucide-react";

const links = [
  { to: "/", icon: Home, label: "Home" },
  { to: "/restaurants", icon: UtensilsCrossed, label: "Eat" },
  { to: "/wallet", icon: Wallet, label: "Wallet" },
  { to: "/gift", icon: Gift, label: "Gift" },
  { to: "/card-swap", icon: CreditCard, label: "Card" },
  { to: "/welfare", icon: Zap, label: "360" },
];

export function BottomNav() {
  const location = useLocation();

  return (
    <nav aria-label="Student navigation" className="workspace-nav fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-lg md:sticky md:top-0 md:border-b md:border-t-0">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-around px-1 py-2 md:justify-end md:gap-2 md:px-5 md:py-3">
        <p className="mr-auto hidden font-display text-lg font-semibold lg:block">Student workspace</p>
        {links.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to;
          return (
            <RouterNavLink
              key={to}
              to={to}
              className={`flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-xs md:flex-none md:flex-row md:gap-2 md:px-3 font-medium transition-colors ${
                active ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.2 : 1.6} />
              <span>{label}</span>
            </RouterNavLink>
          );
        })}
      </div>
    </nav>
  );
}
