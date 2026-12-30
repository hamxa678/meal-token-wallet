export interface RestaurantData {
  id: string;
  name: string;
  cuisine: string;
  image: string;
  address?: string;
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
            <p className="mt-0.5 text-sm text-muted-foreground">{restaurant.cuisine}</p>
          </div>
        </div>
        {restaurant.address && <p className="mt-2 truncate text-xs text-muted-foreground">{restaurant.address}</p>}
      </div>
    </button>
  );
}
