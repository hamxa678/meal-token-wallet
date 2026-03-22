import { Star, Clock } from "lucide-react";

export interface RestaurantData {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  distance: string;
  deliveryTime: string;
  image: string;
  priceRange: string;
}

export function RestaurantCard({ restaurant, onClick }: { restaurant: RestaurantData; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group w-full rounded-2xl border border-border bg-card text-left shadow-sm transition-all hover:shadow-md active:scale-[0.98]"
    >
      <div className="aspect-[16/10] overflow-hidden rounded-t-2xl bg-muted">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold leading-snug">{restaurant.name}</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">{restaurant.cuisine} · {restaurant.priceRange}</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-token-active/10 px-2 py-0.5 text-xs font-semibold text-token-active">
            <Star size={12} fill="currentColor" />
            {restaurant.rating}
          </span>
        </div>
        <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><Clock size={12} /> {restaurant.deliveryTime}</span>
          <span>{restaurant.distance}</span>
        </div>
      </div>
    </button>
  );
}
