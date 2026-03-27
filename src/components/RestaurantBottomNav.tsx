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
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/90 backdrop-blur-lg safe-area-bottom">
      <div className="mx-auto flex max-w-lg items-center justify-around py-2">
        {links.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to;
          return (
            <RouterNavLink
              key={to}
              to={to}
              className={`flex flex-col items-center gap-0.5 px-2 py-1.5 text-[10px] font-medium transition-colors ${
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
