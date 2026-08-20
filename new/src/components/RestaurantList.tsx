import RestaurantCard from "@/components/RestaurantCard";
import type { Restaurant } from "@/types/restaurant";

export default function RestaurantList({ items }: { items: Restaurant[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-md px-margin py-md">
      {items.map((restaurant) => (
        <RestaurantCard key={restaurant.id} restaurant={restaurant} />
      ))}
    </div>
  );
}
