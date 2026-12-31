import { NavLink as RouterNavLink, useLocation } from "react-router-dom";
import { LayoutDashboard, UtensilsCrossed, CreditCard, Users, ClipboardList, ScrollText, Zap } from "lucide-react";

const links = [
  { to: "/r/dashboard", icon: LayoutDashboard, label: "Home" },
  { to: "/r/orders", icon: ClipboardList, label: "Orders" },
  { to: "/r/menu", icon: UtensilsCrossed, label: "Menu" },
  { to: "/r/tokens", icon: CreditCard, label: "Tokens" },
  { to: "/r/welfare", icon: Zap, label: "360" },
  { to: "/r/cards", icon: Users, label: "Cards" },
  { to: "/r/reports", icon: ScrollText, label: "Reports" },
];

export function RestaurantBottomNav() {
  const location = useLocation();

  return (
    <nav aria-label="Restaurant navigation" className="workspace-nav fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-lg md:sticky md:top-0 md:border-b md:border-t-0">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-around px-1 py-2 md:justify-end md:gap-2 md:px-5 md:py-3">
        <p className="mr-auto hidden font-display text-lg font-semibold lg:block">Restaurant workspace</p>
        {links.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to;
          return (
            <RouterNavLink
              key={to}
              to={to}
              className={`flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] md:flex-none md:flex-row md:gap-2 md:px-2 md:text-xs font-medium transition-colors ${
                active ? "text-accent" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon size={18} strokeWidth={active ? 2.2 : 1.6} />
              <span>{label}</span>
            </RouterNavLink>
          );
        })}
      </div>
    </nav>
  );
}
