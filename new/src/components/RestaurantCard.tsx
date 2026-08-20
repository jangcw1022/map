import { categoryLabel } from "@/data/categories";
import type { Restaurant } from "@/types/restaurant";

export default function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
  const badgeLabel = restaurant.category ? categoryLabel(restaurant.category) : restaurant.rawCategory || "기타";
  const mapUrl = `https://map.naver.com/p/search/${encodeURIComponent(restaurant.address)} ${encodeURIComponent(restaurant.name)}`;

  return (
    <div className="flex flex-col gap-xs bg-surface-container-lowest border border-surface-container rounded-lg p-md">
      <div className="flex items-start justify-between gap-sm">
        <h3 className="font-body-lg text-body-lg text-on-surface">{restaurant.name}</h3>
        <span className="shrink-0 px-sm py-[2px] rounded-full bg-primary-container/10 text-primary font-label-md">
          {badgeLabel}
        </span>
      </div>
      <p className="font-body-sm text-body-sm text-on-surface-variant">{restaurant.address}</p>
      <div className="flex items-center gap-md mt-xs">
        {restaurant.tel && (
          <a
            href={`tel:${restaurant.tel}`}
            className="font-label-md text-primary hover:underline"
          >
            {restaurant.tel}
          </a>
        )}
        <a
          href={mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-label-md text-on-surface-variant hover:text-primary transition-colors"
        >
          지도에서 보기
        </a>
      </div>
    </div>
  );
}
