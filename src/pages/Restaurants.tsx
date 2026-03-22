import { useState } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { RestaurantCard } from "@/components/RestaurantCard";
import { mockRestaurants } from "@/data/mock";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

const cuisines = ["All", "Italian", "Turkish", "Japanese", "American", "Indian"];

export default function Restaurants() {
  const [search, setSearch] = useState("");
  const [activeCuisine, setActiveCuisine] = useState("All");
  const navigate = useNavigate();

  const filtered = mockRestaurants.filter((r) => {
    const matchSearch = r.name.toLowerCase().includes(search.toLowerCase());
    const matchCuisine = activeCuisine === "All" || r.cuisine === activeCuisine;
    return matchSearch && matchCuisine;
  });

  return (
    <div className="min-h-screen pb-24">
      <header className="px-5 pt-12 pb-2">
        <ScrollReveal>
          <h1 className="font-display text-2xl font-bold tracking-tight">Restaurants</h1>
        </ScrollReveal>
      </header>

      {/* Search */}
      <ScrollReveal className="px-5 pt-2" delay={80}>
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search restaurants..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-border bg-card py-2.5 pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </ScrollReveal>

      {/* Cuisine filter */}
      <ScrollReveal className="px-5 pt-4" delay={140}>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {cuisines.map((c) => (
            <button
              key={c}
              onClick={() => setActiveCuisine(c)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors active:scale-95 ${
                activeCuisine === c
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </ScrollReveal>

      {/* Grid */}
      <div className="mt-4 grid grid-cols-2 gap-3 px-5">
        {filtered.map((r, i) => (
          <ScrollReveal key={r.id} delay={200 + i * 60}>
            <RestaurantCard restaurant={r} onClick={() => navigate(`/restaurants/${r.id}`)} />
          </ScrollReveal>
        ))}
        {filtered.length === 0 && (
          <ScrollReveal className="col-span-2 py-12 text-center text-muted-foreground">
            <p>No restaurants found. Try a different search.</p>
          </ScrollReveal>
        )}
      </div>
    </div>
  );
}
