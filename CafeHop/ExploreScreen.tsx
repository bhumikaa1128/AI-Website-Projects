import React, { useState } from 'react';
import { List, Map as MapIcon, MapPin, Percent, RotateCcw, Search, SlidersHorizontal, Star, X } from 'lucide-react';
import type {
  AmbienceType,
  Cafe,
  CafeCategory,
  CityName,
  FilterState,
  PriceTier,
  PurposeType,
  VenueType,
} from '../types/cafe';
import { CafeCard } from './CafeCard';
import { CafeImage } from './CafeImage';

interface ExploreScreenProps {
  cafes: Cafe[];
  selectedCity: CityName | 'All Cities';
  filters: FilterState;
  favourites: string[];
  onUpdateFilters: (next: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onToggleFavourite: (id: string) => void;
  onSelectCafe: (cafe: Cafe) => void;
  onOpenLocationModal: () => void;
}

const CAFE_CATEGORY_OPTIONS: CafeCategory[] = [
  'Coffee Shops',
  'Aesthetic Cafés',
  'Study Cafés',
  'Rooftop Cafés',
  'Dessert Places',
  'Brunch Spots',
];

const RESTAURANT_CATEGORY_OPTIONS: CafeCategory[] = [
  'Fine Dining',
  'Casual Dining',
  'Pan-Asian',
  'Italian & Bistro',
  'Regional Indian',
];

const VENUE_TYPE_OPTIONS: Array<{ value: VenueType | 'All'; label: string }> = [
  { value: 'All', label: 'All Spots' },
  { value: 'Cafe', label: 'Cafés' },
  { value: 'Restaurant', label: 'Restaurants' },
];

const DISCOUNT_OPTIONS = [
  { label: 'Any Offer', value: 0 },
  { label: '20%+ OFF', value: 20 },
  { label: '25%+ OFF', value: 25 },
  { label: '30%+ OFF', value: 30 },
];

const PRICE_OPTIONS: Array<PriceTier | 'All'> = ['All', 'Budget', 'Moderate', 'Premium'];
const RATING_OPTIONS = [
  { label: 'Any', value: 0 },
  { label: '3.0+', value: 3 },
  { label: '4.0+', value: 4 },
  { label: '4.5+', value: 4.5 },
];
const AMBIENCE_OPTIONS: Array<AmbienceType | 'All'> = ['All', 'Aesthetic', 'Quiet', 'Rooftop', 'Outdoor', 'Luxury'];
const PURPOSE_OPTIONS: Array<PurposeType | 'All'> = ['All', 'Study', 'Friends', 'Date', 'Work'];

export const ExploreScreen: React.FC<ExploreScreenProps> = ({
  cafes,
  selectedCity,
  filters,
  favourites,
  onUpdateFilters,
  onResetFilters,
  onToggleFavourite,
  onSelectCafe,
  onOpenLocationModal,
}) => {
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [selectedMapCafeId, setSelectedMapCafeId] = useState<string | null>(null);

  const visibleCategories: Array<CafeCategory | 'All'> =
    filters.venueType === 'Cafe'
      ? ['All', ...CAFE_CATEGORY_OPTIONS]
      : filters.venueType === 'Restaurant'
      ? ['All', ...RESTAURANT_CATEGORY_OPTIONS]
      : ['All', ...CAFE_CATEGORY_OPTIONS, ...RESTAURANT_CATEGORY_OPTIONS];

  const filteredCafes = cafes.filter((cafe) => {
    if (selectedCity !== 'All Cities' && cafe.city !== selectedCity) return false;
    if (filters.venueType !== 'All' && cafe.venueType !== filters.venueType) return false;

    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      const hay = `${cafe.name} ${cafe.venueType} ${cafe.city} ${cafe.area} ${cafe.category} ${cafe.cuisine || ''} ${cafe.description} ${cafe.ambienceTags.join(' ')} ${cafe.offer?.headline || ''} ${cafe.popularMenu.map((m) => m.name).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    if (filters.area.trim()) {
      const a = filters.area.trim().toLowerCase();
      if (!cafe.area.toLowerCase().includes(a) && !cafe.city.toLowerCase().includes(a)) {
        return false;
      }
    }

    if (filters.category !== 'All' && cafe.category !== filters.category) return false;
    if (filters.priceTier !== 'All' && cafe.priceTier !== filters.priceTier) return false;
    if (filters.minRating > 0 && cafe.rating < filters.minRating) return false;
    if (filters.minDiscount > 0 && (cafe.offer?.discountPercent || 0) < filters.minDiscount) {
      return false;
    }

    if (filters.ambience !== 'All') {
      const matchesAmbience =
        cafe.ambienceTags.includes(filters.ambience) ||
        (filters.ambience === 'Quiet' && cafe.ambienceTags.includes('Peaceful'));
      if (!matchesAmbience) return false;
    }

    if (filters.purpose !== 'All' && !cafe.purposes.includes(filters.purpose)) return false;
    if (filters.mood !== 'All' && !cafe.moods.includes(filters.mood)) return false;

    return true;
  });

  const activeFilterCount =
    (filters.venueType !== 'All' ? 1 : 0) +
    (filters.category !== 'All' ? 1 : 0) +
    (filters.priceTier !== 'All' ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.minDiscount > 0 ? 1 : 0) +
    (filters.ambience !== 'All' ? 1 : 0) +
    (filters.purpose !== 'All' ? 1 : 0) +
    (filters.mood !== 'All' ? 1 : 0) +
    (filters.area.trim() ? 1 : 0);

  const mapHighlightedCafe =
    filteredCafes.find((c) => c.id === selectedMapCafeId) || filteredCafes[0] || null;

  return (
    <div className="space-y-5 pb-6">
      {/* Search + Controls Bar */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#3B2318]">
              Explore Cafés &amp; Dining
            </h1>
            <p className="text-xs sm:text-sm text-[#3B2318]/70">
              Showing <span className="font-semibold tabular-nums">{filteredCafes.length}</span> curated spots{' '}
              {selectedCity !== 'All Cities' ? `in ${selectedCity}` : 'across India'}
              {filters.area ? ` · ${filters.area}` : ''}
              {filters.minDiscount > 0 ? ` · ${filters.minDiscount}%+ OFF deals` : ''}
              {filters.mood !== 'All' ? ` · ${filters.mood}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Venue Type Toggle */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F4EBDD] border border-[#5B3828]/10">
              {VENUE_TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateFilters({ venueType: opt.value, category: 'All' })}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    filters.venueType === opt.value
                      ? 'bg-[#5B3828] text-white'
                      : 'text-[#5B3828]/80 hover:text-[#3B2318]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* List vs Map Switcher */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F4EBDD] border border-[#5B3828]/10">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  viewMode === 'list' ? 'bg-white text-[#3B2318]' : 'text-[#5B3828]/75 hover:text-[#3B2318]'
                }`}
              >
                <List className="w-4 h-4" />
                <span>List</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  viewMode === 'map' ? 'bg-white text-[#3B2318]' : 'text-[#5B3828]/75 hover:text-[#3B2318]'
                }`}
              >
                <MapIcon className="w-4 h-4" />
                <span>Map</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5B3828]/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onUpdateFilters({ search: e.target.value })}
              placeholder="Search cafés, restaurants, cuisines, areas or menu items..."
              className="w-full min-h-[46px] rounded-2xl bg-white border border-[#5B3828]/15 pl-10 pr-10 text-sm text-[#3B2318] focus:outline-none focus:ring-2 focus:ring-[#5B3828]"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onUpdateFilters({ search: '' })}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-[#5B3828]/60 hover:text-[#3B2318]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() =>
                onUpdateFilters({ minDiscount: filters.minDiscount >= 25 ? 0 : 25 })
              }
              className={`min-h-[46px] px-4 rounded-2xl border text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                filters.minDiscount >= 25
                  ? 'bg-[#C99565] text-[#1E100A] border-[#C99565]'
                  : 'bg-white text-[#5B3828] border-[#5B3828]/15 hover:bg-[#F4EBDD]'
              }`}
            >
              <Percent className="w-4 h-4" />
              <span>25%+ Deals</span>
            </button>

            <button
              type="button"
              onClick={() => setShowFilterDrawer((v) => !v)}
              className={`min-h-[46px] px-4 rounded-2xl border text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                showFilterDrawer || activeFilterCount > 0
                  ? 'bg-[#5B3828] text-white border-[#5B3828]'
                  : 'bg-white text-[#5B3828] border-[#5B3828]/15 hover:bg-[#F4EBDD]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            </button>

            <button
              type="button"
              onClick={onOpenLocationModal}
              className="min-h-[46px] px-4 rounded-2xl bg-white border border-[#5B3828]/15 text-sm font-medium text-[#5B3828] hover:bg-[#F4EBDD] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <MapPin className="w-4 h-4 text-[#C99565]" />
              <span>{selectedCity}</span>
            </button>
          </div>
        </div>

        {/* Category Horizontal Ribbon */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {visibleCategories.map((cat) => {
            const active = filters.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onUpdateFilters({ category: cat })}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors border ${
                  active
                    ? 'bg-[#5B3828] text-white border-[#5B3828]'
                    : 'bg-white text-[#3B2318]/80 border-[#5B3828]/12 hover:bg-[#F4EBDD]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Expandable Multi-Filter Panel */}
        {showFilterDrawer && (
          <div className="rounded-3xl bg-white border border-[#5B3828]/15 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#3B2318]">Refine Cafés &amp; Restaurants</h2>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="text-xs font-semibold text-[#5B3828] hover:underline inline-flex items-center gap-1 min-h-[36px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset all</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* District Discount Filter */}
              <div>
                <p className="text-xs font-semibold text-[#5B3828]/75 mb-2">District Offer</p>
                <div className="flex flex-wrap gap-1.5">
                  {DISCOUNT_OPTIONS.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => onUpdateFilters({ minDiscount: opt.value })}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-medium border tabular-nums transition-colors ${
                        filters.minDiscount === opt.value
                          ? 'bg-[#5B3828] text-white border-[#5B3828]'
                          : 'bg-[#FAF6F0] text-[#3B2318] border-[#5B3828]/10 hover:bg-[#F4EBDD]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div>
                <p className="text-xs font-semibold text-[#5B3828]/75 mb-2">Price Range</p>
                <div className="flex flex-wrap gap-1.5">
                  {PRICE_OPTIONS.map((price) => (
                    <button
                      key={price}
                      type="button"
                      onClick={() => onUpdateFilters({ priceTier: price })}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-medium border transition-colors ${
                        filters.priceTier === price
                          ? 'bg-[#5B3828] text-white border-[#5B3828]'
                          : 'bg-[#FAF6F0] text-[#3B2318] border-[#5B3828]/10 hover:bg-[#F4EBDD]'
                      }`}
                    >
                      {price}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rating Filter */}
              <div>
                <p className="text-xs font-semibold text-[#5B3828]/75 mb-2">Minimum Rating</p>
                <div className="flex flex-wrap gap-1.5">
                  {RATING_OPTIONS.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => onUpdateFilters({ minRating: opt.value })}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-medium border tabular-nums transition-colors ${
                        filters.minRating === opt.value
                          ? 'bg-[#5B3828] text-white border-[#5B3828]'
                          : 'bg-[#FAF6F0] text-[#3B2318] border-[#5B3828]/10 hover:bg-[#F4EBDD]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ambience Filter */}
              <div>
                <p className="text-xs font-semibold text-[#5B3828]/75 mb-2">Ambience</p>
                <div className="flex flex-wrap gap-1.5">
                  {AMBIENCE_OPTIONS.map((amb) => (
                    <button
                      key={amb}
                      type="button"
                      onClick={() => onUpdateFilters({ ambience: amb })}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-medium border transition-colors ${
                        filters.ambience === amb
                          ? 'bg-[#5B3828] text-white border-[#5B3828]'
                          : 'bg-[#FAF6F0] text-[#3B2318] border-[#5B3828]/10 hover:bg-[#F4EBDD]'
                      }`}
                    >
                      {amb}
                    </button>
                  ))}
                </div>
              </div>

              {/* Purpose Filter */}
              <div>
                <p className="text-xs font-semibold text-[#5B3828]/75 mb-2">Purpose</p>
                <div className="flex flex-wrap gap-1.5">
                  {PURPOSE_OPTIONS.map((pur) => (
                    <button
                      key={pur}
                      type="button"
                      onClick={() => onUpdateFilters({ purpose: pur })}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-medium border transition-colors ${
                        filters.purpose === pur
                          ? 'bg-[#5B3828] text-white border-[#5B3828]'
                          : 'bg-[#FAF6F0] text-[#3B2318] border-[#5B3828]/10 hover:bg-[#F4EBDD]'
                      }`}
                    >
                      {pur}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {(filters.area || filters.mood !== 'All') && (
              <div className="pt-2 border-t border-[#5B3828]/10 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#5B3828]/70">Active context:</span>
                {filters.area && (
                  <button
                    type="button"
                    onClick={() => onUpdateFilters({ area: '' })}
                    className="px-2.5 py-1 rounded-lg bg-[#F4EBDD] text-[#5B3828] font-medium inline-flex items-center gap-1"
                  >
                    Area: {filters.area} <X className="w-3 h-3" />
                  </button>
                )}
                {filters.mood !== 'All' && (
                  <button
                    type="button"
                    onClick={() => onUpdateFilters({ mood: 'All' })}
                    className="px-2.5 py-1 rounded-lg bg-[#F4EBDD] text-[#5B3828] font-medium inline-flex items-center gap-1"
                  >
                    Mood: {filters.mood} <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Empty State */}
      {filteredCafes.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#5B3828]/10 p-10 text-center max-w-lg mx-auto">
          <p className="font-display text-lg font-bold text-[#3B2318]">
            No matching cafés in {selectedCity}
          </p>
          <p className="mt-1.5 text-sm text-[#3B2318]/70">
            Try clearing one of your filters or switching to All Cities to explore more demonstration cafés.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={onResetFilters}
              className="min-h-[44px] px-5 rounded-xl bg-[#5B3828] text-white text-sm font-semibold hover:bg-[#3B2318]"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={onOpenLocationModal}
              className="min-h-[44px] px-5 rounded-xl bg-[#F4EBDD] text-[#5B3828] text-sm font-semibold hover:bg-[#E9B9A7]/50"
            >
              Change City
            </button>
          </div>
        </div>
      ) : viewMode === 'list' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCafes.map((cafe) => (
            <CafeCard
              key={cafe.id}
              cafe={cafe}
              isFavourite={favourites.includes(cafe.id)}
              onToggleFavourite={onToggleFavourite}
              onSelect={onSelectCafe}
            />
          ))}
        </div>
      ) : (
        /* D. Sample Map View */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 rounded-3xl bg-[#F4EBDD] border border-[#5B3828]/15 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#5B3828]">
                Sample Neighbourhood Map · {selectedCity}
              </span>
              <span className="text-[#5B3828]/70">
                Demonstration layout (no live GPS)
              </span>
            </div>

            {/* Interactive Vector Neighbourhood Map */}
            <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] rounded-2xl bg-[#FAF6F0] border border-[#5B3828]/10 overflow-hidden">
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full opacity-55 pointer-events-none"
                aria-hidden="true"
              >
                {/* Stylized road grid */}
                <path d="M0 30 Q 40 24, 100 36" stroke="#C99565" strokeWidth="0.8" fill="none" />
                <path d="M0 62 Q 55 54, 100 66" stroke="#C99565" strokeWidth="0.9" fill="none" />
                <path d="M28 0 Q 32 50, 22 100" stroke="#C99565" strokeWidth="0.7" fill="none" />
                <path d="M58 0 Q 52 45, 64 100" stroke="#C99565" strokeWidth="0.8" fill="none" />
                <circle cx="48" cy="48" r="14" stroke="#E9B9A7" strokeWidth="0.7" fill="none" />
                <rect x="8" y="10" width="16" height="14" rx="3" fill="#E9B9A7" fillOpacity="0.22" />
                <rect x="70" y="14" width="20" height="16" rx="4" fill="#C99565" fillOpacity="0.16" />
                <rect x="12" y="72" width="22" height="18" rx="4" fill="#C99565" fillOpacity="0.16" />
              </svg>

              {filteredCafes.map((cafe) => {
                const isSelected = mapHighlightedCafe?.id === cafe.id;
                return (
                  <button
                    key={cafe.id}
                    type="button"
                    onClick={() => setSelectedMapCafeId(cafe.id)}
                    style={{ left: `${cafe.mapCoords.x}%`, top: `${cafe.mapCoords.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 min-h-[40px] px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-sm transition-transform flex items-center gap-1 whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#5B3828] text-white scale-110 z-20'
                        : 'bg-white text-[#3B2318] border border-[#5B3828]/25 hover:scale-105 z-10'
                    }`}
                  >
                    <MapPin className={`w-3 h-3 ${isSelected ? 'text-[#E9B9A7]' : 'text-[#C99565]'}`} />
                    <span className="max-w-[95px] truncate">{cafe.name.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>

            {mapHighlightedCafe && (
              <div className="bg-white rounded-2xl p-3.5 border border-[#5B3828]/10 flex items-center gap-3.5">
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#F4EBDD]">
                  <CafeImage
                    src={mapHighlightedCafe.images[0]}
                    alt={mapHighlightedCafe.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-sm sm:text-base text-[#3B2318] truncate">
                      {mapHighlightedCafe.name}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5B3828] tabular-nums shrink-0">
                      <Star className="w-3.5 h-3.5 fill-[#C99565] text-[#C99565]" />
                      {mapHighlightedCafe.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-xs text-[#3B2318]/70 truncate mt-0.5">
                    {mapHighlightedCafe.area}, {mapHighlightedCafe.city} · {mapHighlightedCafe.priceRangeLabel}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectCafe(mapHighlightedCafe)}
                    className="mt-2 text-xs font-semibold text-[#5B3828] hover:underline"
                  >
                    Open café details →
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Location List alongside Map */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#5B3828]/10 divide-y divide-[#5B3828]/10 overflow-hidden">
            <div className="px-4 py-3 bg-[#F4EBDD]/50">
              <h2 className="font-display text-sm font-bold text-[#3B2318]">
                Location Directory ({filteredCafes.length})
              </h2>
            </div>
            {filteredCafes.map((cafe) => {
              const isSelected = mapHighlightedCafe?.id === cafe.id;
              return (
                <div
                  key={cafe.id}
                  className={`p-3.5 flex items-center justify-between gap-3 transition-colors ${
                    isSelected ? 'bg-[#F4EBDD]/45' : 'hover:bg-[#FAF6F0]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedMapCafeId(cafe.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="text-sm font-semibold text-[#3B2318] truncate">{cafe.name}</p>
                    <p className="text-xs text-[#3B2318]/65 truncate">
                      {cafe.area}, {cafe.city} · {cafe.priceRangeLabel}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectCafe(cafe)}
                    className="min-h-[38px] px-3 rounded-xl bg-[#F4EBDD] text-[#5B3828] text-xs font-semibold hover:bg-[#5B3828] hover:text-white transition-colors shrink-0"
                  >
                    View
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
