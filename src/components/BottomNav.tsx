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
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/90 backdrop-blur-lg safe-area-bottom">
      <div className="mx-auto flex max-w-lg items-center justify-around py-2">
        {links.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to;
          return (
            <RouterNavLink
              key={to}
              to={to}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 text-xs font-medium transition-colors ${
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
