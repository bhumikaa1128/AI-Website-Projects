import React from 'react';
import { Heart, MapPin, Percent, Star } from 'lucide-react';
import type { Cafe } from '../types/cafe';
import { CafeImage } from './CafeImage';

interface CafeCardProps {
  cafe: Cafe;
  isFavourite: boolean;
  onToggleFavourite: (id: string) => void;
  onSelect: (cafe: Cafe) => void;
  compact?: boolean;
}

export const CafeCard: React.FC<CafeCardProps> = ({
  cafe,
  isFavourite,
  onToggleFavourite,
  onSelect,
  compact = false,
}) => {
  return (
    <article className="group bg-white rounded-3xl border border-[#5B3828]/10 overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 flex flex-col">
      <div className={`relative ${compact ? 'aspect-[4/3]' : 'aspect-[16/10] sm:aspect-[4/3]'} overflow-hidden bg-[#F4EBDD]`}>
        <button
          type="button"
          onClick={() => onSelect(cafe)}
          className="w-full h-full block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3828]"
          aria-label={`View details for ${cafe.name}`}
        >
          <CafeImage
            src={cafe.images[0]}
            alt={`${cafe.name} in ${cafe.area}, ${cafe.city}`}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent pointer-events-none" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavourite(cafe.id);
          }}
          aria-label={isFavourite ? `Remove ${cafe.name} from favourites` : `Save ${cafe.name} to favourites`}
          aria-pressed={isFavourite}
          className="absolute top-2.5 right-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white/90 backdrop-blur-sm text-[#5B3828] hover:bg-white active:scale-90 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3828]"
        >
          <Heart
            className={`w-5 h-5 transition-colors ${
              isFavourite ? 'fill-[#5B3828] text-[#5B3828]' : 'text-[#5B3828]'
            }`}
          />
        </button>

        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white pointer-events-none gap-2">
          <span className="text-xs font-medium truncate">
            {cafe.venueType === 'Restaurant' ? `Restaurant · ${cafe.category}` : cafe.category}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums shrink-0">
            <Star className="w-3.5 h-3.5 fill-[#E9B9A7] text-[#E9B9A7]" />
            {cafe.rating.toFixed(1)}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onSelect(cafe)}
        className="p-4 flex-1 flex flex-col justify-between text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5B3828]"
      >
        <div>
          <h3 className="font-display font-semibold text-base sm:text-lg text-[#3B2318] leading-snug line-clamp-1">
            {cafe.name}
          </h3>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-[#5B3828]/75">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-[#C99565]" />
            <span className="truncate">
              {cafe.area}, {cafe.city}
              {cafe.cuisine ? ` · ${cafe.cuisine}` : ''}
            </span>
          </div>
          {!compact && (
            <p className="mt-2.5 text-sm text-[#3B2318]/75 leading-relaxed line-clamp-2">
              {cafe.description}
            </p>
          )}
        </div>

        <div className="mt-3.5 space-y-2.5">
          {cafe.offer && (
            <div className="rounded-xl bg-[#F4EBDD]/85 px-3 py-2 flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#5B3828] truncate">
                <Percent className="w-3.5 h-3.5 text-[#C99565] shrink-0" />
                <span className="truncate">{cafe.offer.headline}</span>
              </span>
              <span className="text-[11px] font-medium text-[#5B3828]/80 whitespace-nowrap shrink-0">
                {cafe.offer.offerType}
              </span>
            </div>
          )}

          <div className="pt-2.5 border-t border-[#5B3828]/8 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#5B3828] tabular-nums">{cafe.priceRangeLabel}</span>
            <span className="text-[#5B3828]/65 tabular-nums">
              {cafe.priceTier} · {cafe.reviewCount} reviews
            </span>
          </div>
        </div>
      </button>
    </article>
  );
};
